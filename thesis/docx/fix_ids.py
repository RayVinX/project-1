"""Give every drawing in a .docx a unique wp:docPr id (docx-js writes id=1 for all)."""
import re, sys, zipfile, shutil, os

path = sys.argv[1]
tmp = path + '.tmp'
with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == 'word/document.xml':
            n = iter(range(1, 10**6))
            data = re.sub(rb'<wp:docPr id="\d+" name="[^"]*"',
                          lambda m: b'<wp:docPr id="%d" name="Picture %d"' % ((k := next(n)), k), data)
        if not item.filename.endswith('/'):
            zout.writestr(item, data)
shutil.move(tmp, path)
