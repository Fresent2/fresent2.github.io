"""Build per-paper TeX bundles and verify every archived file against the repository."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from os import environ

root = Path(environ.get('PAPERS_DIR', '../math-preprints')) / 'articles'
for folder in sorted(root.iterdir()):
    if not (folder / 'main.tex').is_file():
        continue
    files = {p.relative_to(folder).as_posix():p for p in sorted(folder.rglob('*'))
             if p.is_file() and (p.suffix in {'.tex','.bib','.bbl','.bst','.sty','.png','.dat'}
             or p.name == '00README.json' or p.suffix == '.pdf' and 'figures' in p.relative_to(folder).parts)}
    dest = Path('docs/papers') / folder.name / (folder.name + '-source.zip')
    dest.parent.mkdir(parents=True,exist_ok=True)
    def matches():
        with ZipFile(dest) as z:
            return len(z.namelist()) == len(files) and set(z.namelist()) == set(files) and all(z.read(name)==file.read_bytes() for name,file in files.items())
    if 'SOURCE_ZIPS' in environ:
        dest.write_bytes((Path(environ['SOURCE_ZIPS']) / (folder.name + '.zip')).read_bytes())
    elif not dest.exists() or not matches():
        with ZipFile(dest,'w',ZIP_DEFLATED,compresslevel=8) as z:
            for name,file in files.items():
                z.writestr(name,file.read_bytes())
    assert matches(), dest
