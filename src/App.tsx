import { Editor } from './components/Editor';
import { Viewer } from './components/Viewer';
import { useEditorStore } from './stores/editorStore';
import { AppMode } from './types/editor';
import './App.css';

function App() {
  const mode = useEditorStore((state) => state.mode);

  if (mode === AppMode.DEBUG) {
    return <Editor />;
  }

  return <Viewer />;
}

export default App;
