"""One-off: builds offline height grids (Int16 metres, north-first rows) from NOAA ETOPO1 via ERDDAP.
world.bin: 1deg 180x360 from (89.5,-179.5); pk.bin: 0.1deg 150x180 from (37.95,60.05). Sea floor clamped to 0 at lookup."""
import csv, io, struct, urllib.request, sys
def grid(lat_a, lat_b, lng_a, lng_b, stride, rows, cols, out):
    url=f"https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv?altitude%5B({lat_a}):{stride}:({lat_b})%5D%5B({lng_a}):{stride}:({lng_b})%5D"
    rowsd=list(csv.reader(io.StringIO(urllib.request.urlopen(url,timeout=300).read().decode())))[2:]
    pts=sorted(((-float(a),float(b),int(float(v))) for a,b,v in rowsd))
    assert len(pts)==rows*cols,(out,len(pts))
    open(out,"wb").write(struct.pack(f"<{len(pts)}h",*[max(-500,min(9000,v)) for _,_,v in pts])); print(out,len(pts))
grid(23.05,37.95,60.05,77.95,6,150,180,"public/elevation/pk.bin")
grid(-89.5,89.5,-179.5,179.5,60,180,360,"public/elevation/world.bin")
