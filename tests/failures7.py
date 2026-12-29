"""Fault injection with temporary databases and no external calls."""
from pathlib import Path
import tempfile,sys,sqlite3,os,json,importlib
from unittest.mock import patch
from types import SimpleNamespace
sys.path[:0]=['voice','story']
from providers import process,read
from api import handle
from store import Store
def rejects(f,message):
    try:f()
    except ValueError as exc:
        assert message.lower() in str(exc).lower(),str(exc)
        return
    raise AssertionError(message)
with tempfile.TemporaryDirectory() as folder:
    base=Path(folder)
    os.environ['TC_STORY_DB']=str(base/'qa.sqlite3')
    dst=sqlite3.connect(os.environ['TC_STORY_DB'])
    src=sqlite3.connect('file:data/rehearsal6.sqlite3?mode=ro',uri=True)
    src.backup(dst);src.close();dst.close()
    q=read('data/episodes/demo1/request.json')
    sys.argv=['episode',folder]
    episode=importlib.import_module('episode')
    story,cast=episode.context(q,True)
    with patch.object(episode.shutil,'disk_usage',return_value=SimpleNamespace(free=1)):
        rejects(lambda:episode.context(q),'disk space')
    rejects(lambda:process('john','ta',cast['john'],'policy test'),'policy')
    with sqlite3.connect(os.environ['TC_STORY_DB']) as c:c.execute("delete from voice_defaults where actor='ram'")
    c.close()
    rejects(lambda:episode.context(q),'ram')
    db=Store(os.environ['TC_STORY_DB'])
    rejects(lambda:db.state(2),'missing_predecessor')
    rejects(lambda:db.apply(dict(action='confirm',number=1,id=2,options=story['settings'],title='x',owner='john',script='broken text')),'')
    db.db.close()
    print('Disk, policy, missing speaker, predecessor and invalid story passed.')
