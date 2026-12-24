from unittest.mock import patch
from io import BytesIO
import json, os, unittest
import meridian as m

class TestRunner(unittest.TestCase):
    def test_block(self):
        for name in ['../secret.js','.github/workflows/test.yml','index.html','tools/file.py','chapter2/../../x.js']:
            with self.assertRaises(SystemExit):
                m.source(name)
        with self.assertRaises(SystemExit):
            m.changes({'edits':[dict(file='game.js',before=' ',after='x')]})

    def test_request(self):
        data={'edits':[dict(file='chapter2/mock.cjs',before='',after='// local fixture\n')]}
        reply=dict(status='completed',output=[dict(content=[dict(type='output_text',text=json.dumps(data))])])
        with patch.dict(os.environ,dict(MODE='edit',FILES='chapter2/mock.cjs',OPENAI_API_KEY='fake-key',TASK='test')),patch.object(m.urllib.request,'urlopen',return_value=BytesIO(json.dumps(reply).encode())) as call,patch.object(m.Path,'write_text') as save:
            m.request()
            call.assert_called_once()
            self.assertNotIn(b'fake-key',call.call_args.args[0].data)
            save.assert_called_once_with(json.dumps(data))

if __name__=='__main__':
    unittest.main()
