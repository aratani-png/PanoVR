import { FolderSelector } from './FolderSelector';
import { ImageList } from './ImageList';
import { GridEditor } from './GridEditor';
import { EditorToolbar } from './EditorToolbar';

export const Editor: React.FC = () => {
  return (
    <div style={styles.container}>
      <EditorToolbar />
      <div style={styles.content}>
        {/* Left sidebar - Image list */}
        <div style={styles.sidebar}>
          <FolderSelector />
          <ImageList />
        </div>

        {/* Main area - Grid editor */}
        <GridEditor />
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#1a1a1a',
    color: '#fff',
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  sidebar: {
    width: 250,
    backgroundColor: '#222',
    borderRight: '1px solid #333',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
};
