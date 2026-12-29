import sys,os,json,time
from concurrent.futures import ThreadPoolExecutor
import pyarrow.fs as fs, pyarrow.parquet as pq, pyarrow.compute as pc, pyarrow as pa
from urllib.parse import urlparse
import shapely
theme,typ=sys.argv[1:3]
ca=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
p=urlparse(os.environ.get('HTTPS_PROXY') or os.environ['https_proxy'])
po={'scheme':p.scheme,'host':p.hostname,'port':p.port}
if p.username: po.update(username=p.username,password=p.password)
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=po,tls_ca_file_path=ca)
B=(106.712,10.785,106.732,10.803)
base=f'overturemaps-us-west-2/release/2026-12-16.0/theme={theme}/type={typ}/'
t=time.time()
fl=[f.path for f in s3.get_file_info(fs.FileSelector(base)) if f.size]
print(len(fl),'files',flush=True)
def scan(path):
    f=pq.ParquetFile(s3.open_input_file(path)); md=f.metadata
    ix={md.schema.column(i).path:i for i in range(md.num_columns)}
    k=[ix['bbox.'+n] for n in('xmin','xmax','ymin','ymax')]
    hit=[]
    for g in range(md.num_row_groups):
        s=[md.row_group(g).column(i).statistics for i in k]
        if s[0].min<=B[2] and s[1].max>=B[0] and s[2].min<=B[3] and s[3].max>=B[1]: hit.append(g)
    if not hit: return []
    t=f.read_row_groups(hit); b=t['bbox'].combine_chunks()
    m=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),B[2]),pc.greater_equal(b.field('xmax'),B[0])),pc.and_(pc.less_equal(b.field('ymin'),B[3]),pc.greater_equal(b.field('ymax'),B[1])))
    return t.filter(m).to_pylist()
with ThreadPoolExecutor(32) as ex: rows=[r for l in ex.map(scan,fl) for r in l]
out=[]
for r in rows:
    g=shapely.from_wkb(r.pop('geometry'))
    out.append({'type':'Feature','geometry':json.loads(shapely.to_geojson(g)),'properties':json.loads(json.dumps(r,default=str))})
json.dump({'type':'FeatureCollection','features':out},open(f'{typ}.geojson','w'),ensure_ascii=False)
print(typ,len(out),round(time.time()-t))
