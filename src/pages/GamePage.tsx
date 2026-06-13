import React, { useEffect, useState, useCallback } from 'react';
import { GameState, Direction, ExpeditionRecord } from '../types/game';
import {
  createInitialGame,
  movePlayer,
  useTorch,
  rest,
  nextFloor,
  startEscape,
  appraiseItem,
  dropItem,
  calculateEscapeValue,
} from '../engine/gameEngine';
import { GameBoard } from '../components/GameBoard';
import { StatusPanel } from '../components/StatusPanel';
import { InventoryPanel } from '../components/InventoryPanel';
import { ControlPanel } from '../components/ControlPanel';
import { saveExpeditionRecord, getTotalGold, getBestDepth, getExpeditionRecords } from '../utils/storage';

export const GamePage: React.FC = () => {
  const [game, setGame] = useState<GameState>(() => createInitialGame());
  const [showRecords, setShowRecords] = useState(false);

  const handleMove = useCallback((direction: Direction) => {
    setGame((prev) => movePlayer(prev, direction));
  }, []);

  const handleUseTorch = useCallback(() => {
    setGame((prev) => useTorch(prev));
  }, []);

  const handleRest = useCallback(() => {
    setGame((prev) => rest(prev));
  }, []);

  const handleNextFloor = useCallback(() => {
    setGame((prev) => nextFloor(prev));
  }, []);

  const handleStartEscape = useCallback(() => {
    setGame((prev) => startEscape(prev));
  }, []);

  const handleAppraise = useCallback((itemId: string) => {
    setGame((prev) => appraiseItem(prev, itemId));
  }, []);

  const handleDrop = useCallback((itemId: string) => {
    setGame((prev) => dropItem(prev, itemId));
  }, []);

  const handleRestart = useCallback(() => {
    setGame(createInitialGame());
  }, []);

  useEffect(() => {
    if (game.status === 'victory' || game.status === 'defeat') {
      const record: ExpeditionRecord = {
        id: `exp_${Date.now()}`,
        date: new Date().toLocaleString('zh-CN'),
        depth: game.player.depth,
        goldEarned: game.status === 'victory' ? calculateEscapeValue(game) : 0,
        relicsCollected: game.player.inventory.length,
        survived: game.status === 'victory',
        causeOfDeath: game.status === 'defeat' ? game.message : undefined,
      };
      saveExpeditionRecord(record);
    }
  }, [game.status]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (game.status === 'victory' || game.status === 'defeat') {
        if (e.key === 'r' || e.key === 'R') {
          handleRestart();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          handleMove('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          handleMove('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          handleMove('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          handleMove('right');
          break;
        case 'f':
        case 'F':
          handleUseTorch();
          break;
        case 'r':
        case 'R':
          handleRest();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game.status, handleMove, handleUseTorch, handleRest, handleRestart]);

  const canAppraise = game.player.stamina >= 10;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f0f1a',
        color: '#e0e0e0',
        padding: '20px',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: 0, color: '#c0c0ff', fontSize: '28px' }}>
            🏛️ 遗迹搬砖者
          </h1>
          <p style={{ color: '#888', marginTop: '4px' }}>
            肉鸽网格探索 · 推石解谜 · 文物鉴定
          </p>
          <div style={{ fontSize: '14px', color: '#aaa', marginTop: '8px' }}>
            累计金币: 💰 {getTotalGold()} | 最深层数: 🏛️ {getBestDepth()}
            <button
              onClick={() => setShowRecords(!showRecords)}
              style={{
                marginLeft: '16px',
                padding: '4px 12px',
                backgroundColor: '#3d3d5c',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              📜 探险记录
            </button>
          </div>
        </header>

        {showRecords && (
          <div
            style={{
              backgroundColor: '#252540',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '20px',
              maxHeight: '200px',
              overflowY: 'auto',
            }}
          >
            <h3 style={{ marginTop: 0 }}>📜 探险记录</h3>
            {getExpeditionRecords().length === 0 ? (
              <p style={{ color: '#888' }}>还没有探险记录</p>
            ) : (
              <table style={{ width: '100%', fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#aaa' }}>
                    <th style={{ textAlign: 'left' }}>日期</th>
                    <th style={{ textAlign: 'left' }}>层数</th>
                    <th style={{ textAlign: 'left' }}>结果</th>
                    <th style={{ textAlign: 'left' }}>金币</th>
                    <th style={{ textAlign: 'left' }}>文物</th>
                  </tr>
                </thead>
                <tbody>
                  {getExpeditionRecords().slice(0, 10).map((record) => (
                    <tr key={record.id}>
                      <td>{record.date}</td>
                      <td>{record.depth}层</td>
                      <td style={{ color: record.survived ? '#4ade80' : '#f87171' }}>
                        {record.survived ? '✅ 成功撤离' : '💀 探险失败'}
                      </td>
                      <td>💰 {record.goldEarned}</td>
                      <td>{record.relicsCollected}件</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <div
          style={{
            backgroundColor: '#1a1a2e',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '15px',
            color: '#f0f0f0',
            minHeight: '24px',
          }}
        >
          {game.message}
        </div>

        <div
          style={{
            display: 'flex',
            gap: '20px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <StatusPanel
              player={game.player}
              turn={game.turn}
              status={game.status}
            />
            <ControlPanel
              game={game}
              onMove={handleMove}
              onUseTorch={handleUseTorch}
              onRest={handleRest}
              onNextFloor={handleNextFloor}
              onStartEscape={handleStartEscape}
              onRestart={handleRestart}
            />
          </div>

          <GameBoard game={game} />

          <InventoryPanel
            inventory={game.player.inventory}
            onAppraise={handleAppraise}
            onDrop={handleDrop}
            canAppraise={canAppraise}
          />
        </div>

        {(game.status === 'victory' || game.status === 'defeat') && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <div
              style={{
                backgroundColor: '#252540',
                padding: '40px',
                borderRadius: '12px',
                textAlign: 'center',
                maxWidth: '400px',
              }}
            >
              <div style={{ fontSize: '60px', marginBottom: '20px' }}>
                {game.status === 'victory' ? '🎉' : '💀'}
              </div>
              <h2
                style={{
                  color: game.status === 'victory' ? '#4ade80' : '#f87171',
                  marginTop: 0,
                }}
              >
                {game.status === 'victory' ? '探险成功！' : '探险失败...'}
              </h2>
              <p style={{ marginBottom: '20px' }}>{game.message}</p>
              {game.status === 'victory' && (
                <div
                  style={{
                    backgroundColor: '#1a1a2e',
                    padding: '16px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ fontSize: '24px', color: '#fbbf24' }}>
                    💰 {game.escapeValue} 金币
                  </div>
                  <div style={{ fontSize: '14px', color: '#aaa', marginTop: '8px' }}>
                    探索了 {game.player.depth} 层遗迹
                  </div>
                </div>
              )}
              <button
                onClick={handleRestart}
                style={{
                  padding: '12px 32px',
                  backgroundColor: '#a855f7',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                }}
              >
                🔄 再来一次
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
