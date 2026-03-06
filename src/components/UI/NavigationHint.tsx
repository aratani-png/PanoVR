import { useNavigationStore } from '../../stores/navigationStore';
import type { Direction } from '../../types';
import { Direction as Dir } from '../../types';

export const NavigationHint: React.FC = () => {
  const { validMoves, currentPosition } = useNavigationStore();

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      {/* Position indicator */}
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: 4,
          fontSize: 12,
        }}
      >
        位置: ({currentPosition.x}, {currentPosition.y})
      </div>

      {/* WASD controls visualization */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 40px)',
          gridTemplateRows: 'repeat(2, 40px)',
          gap: 4,
        }}
      >
        {/* Top row: W */}
        <div />
        <DirectionKey direction={Dir.NORTH} isValid={validMoves[Dir.NORTH]} label="W" />
        <div />

        {/* Bottom row: A S D */}
        <DirectionKey direction={Dir.WEST} isValid={validMoves[Dir.WEST]} label="A" />
        <DirectionKey direction={Dir.SOUTH} isValid={validMoves[Dir.SOUTH]} label="S" />
        <DirectionKey direction={Dir.EAST} isValid={validMoves[Dir.EAST]} label="D" />
      </div>

      {/* Instructions */}
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: '#aaa',
          padding: '4px 12px',
          borderRadius: 4,
          fontSize: 11,
        }}
      >
        ドラッグで視点回転
      </div>
    </div>
  );
};

interface DirectionKeyProps {
  direction: Direction;
  isValid: boolean;
  label: string;
}

const DirectionKey: React.FC<DirectionKeyProps> = ({ isValid, label }) => {
  return (
    <div
      style={{
        width: 40,
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isValid ? 'rgba(76, 175, 80, 0.8)' : 'rgba(100, 100, 100, 0.5)',
        color: '#fff',
        borderRadius: 6,
        fontSize: 16,
        fontWeight: 'bold',
        transition: 'background-color 0.2s',
      }}
    >
      {label}
    </div>
  );
};
