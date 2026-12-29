"""Install the approved five profiles only where no default has been saved."""
from pathlib import Path
import sqlite3,os,json,shutil,sys
sys.path.insert(0,'story')
from store import Store
base=Path('voice/cast')
voice=Path('data/voices')
voice.mkdir(parents=True,exist_ok=True)
db=Store(os.getenv('TC_STORY_DB','data/stories.sqlite3')).db
with db:
    db.execute('CREATE TABLE IF NOT EXISTS voice_defaults(lang TEXT,actor TEXT,profile TEXT,sample TEXT,PRIMARY KEY(lang,actor))')
db.close()
