import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

import { useWindowDimensions } from 'react-native';

export default function Index() {

  const { width } = useWindowDimensions();

  const NUM_COLUMNS = 3;
  const GAP = 10;

  const CELL_SIZE = (width - GAP * (NUM_COLUMNS + 1)) / NUM_COLUMNS;

  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);

  const [score, setScore] = useState({
    player: 0,
    computer: 0,
  });


  const checkWinner = (board) => {
    const combos = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6],
    ];

    for (let combo of combos) {
      const [a, b, c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line: combo };
      }
    }

    if (board.every(cell => cell !== null)) {
      return { winner: 'draw', line: [] };
    }

    return null;
  };

  const minimax = (newBoard, isMaximizing) => {
    const result = checkWinner(newBoard);

    if (result?.winner === 'O') return 1;
    if (result?.winner === 'X') return -1;
    if (result?.winner === 'draw') return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;

      for (let i = 0; i < 9; i++) {
        if (!newBoard[i]) {
          newBoard[i] = 'O';
          let score = minimax(newBoard, false);
          newBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }

      return bestScore;
    } else {
      let bestScore = Infinity;

      for (let i = 0; i < 9; i++) {
        if (!newBoard[i]) {
          newBoard[i] = 'X';
          let score = minimax(newBoard, true);
          newBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }

      return bestScore;
    }
  };

  const getBestMove = (board) => {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < board.length; i++) {
      if (!board[i]) {
        board[i] = 'O';
        let score = minimax(board, false);
        board[i] = null;

        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }

    return move;
  };

  const handlePress = (index) => {
    if (board[index] || winner || !isPlayerTurn) return;

    const newBoard = [...board];
    newBoard[index] = 'X';

    const result = checkWinner(newBoard);
    setBoard(newBoard);

    if (result) {
      finishGame(result);
      return;
    }

    setIsPlayerTurn(false);

    setTimeout(() => {
      const move = getBestMove(newBoard);
      if (move !== undefined) newBoard[move] = 'O';

      const result = checkWinner(newBoard);
      setBoard([...newBoard]);

      if (result) {
        finishGame(result);
      } else {
        setIsPlayerTurn(true);
      }
    }, 400);
  };

  const finishGame = (result) => {
    setWinner(result.winner);
    setWinningLine(result.line);

    if (result.winner === 'X') {
      setScore(prev => ({ ...prev, player: prev.player + 1 }));
    } else if (result.winner === 'O') {
      setScore(prev => ({ ...prev, computer: prev.computer + 1 }));
    }

    setTimeout(resetGame, 2000);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningLine([]);
    setIsPlayerTurn(true);
  };

  return (
    <View style={styles.container}>

      <View style={styles.scoreBoard}>
        <View style={styles.scoreBox}>
          <Text style={styles.player}>Usuário</Text>
          <Text style={styles.score}>{score.player}</Text>
        </View>

        <Text style={styles.vs}>VS</Text>

        <View style={styles.scoreBox}>
          <Text style={styles.player}>Computador</Text>
          <Text style={styles.score}>{score.computer}</Text>
        </View>
      </View>

      <View style={styles.board}>
        {board.map((cell, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handlePress(index)}
            style={[
              styles.cell,
              { width: CELL_SIZE, height: CELL_SIZE },
              winningLine.includes(index) && styles.winnerCell
            ]}
          >
            <Text style={styles.cellText}>{cell}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {winner && (
        <Text style={styles.result}>
          {winner === 'draw'
            ? 'Empate!'
            : winner === 'X'
            ? 'Você venceu!'
            : 'Computador venceu!'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scoreBoard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },

  scoreBox: {
    alignItems: 'center',
    marginHorizontal: 20,
  },

  player: {
    color: '#000000',
    fontSize: 18,
    marginBottom: 5,
  },

  score: {
    color: '#e93333',
    fontSize: 32,
    fontWeight: 'bold',
  },

  vs: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },

  board: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },

  cell: {
    margin: 5,
    backgroundColor: '#008156',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cellText: {
    fontSize: 40,
    color: '#ff0000',
  },
  result: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: 'bold',
  },
  winnerCell: {
    backgroundColor: '#FFD700',
  },
});
