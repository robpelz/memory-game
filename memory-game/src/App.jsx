// src/App.jsx
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [cards, setCards] = useState([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [clickedCardIds, setClickedCardIds] = useState([]);
  const [message, setMessage] = useState('Klicke auf ein Pokémon!');
  const [isLoading, setIsLoading] = useState(false);

  // Feste Liste von 12 Pokémon-IDs (beliebte Pokémon)
  const POKEMON_IDS = [1, 4, 7, 25, 39, 52, 94, 133, 143, 150, 151, 152];
  // 1: Bisasam, 4: Glumanda, 7: Schiggy, 25: Pikachu, 39: Pummeluff,
  // 52: Mauzi, 94: Gengar, 133: Evoli, 143: Relaxo, 150: Mewtu,
  // 151: Mew, 152: Endivie

  // Pokémon von API laden (nur einmal)
  const fetchPokemon = async () => {
    setIsLoading(true);
    setMessage('Lade Pokémon...');
    
    try {
      // Alle 12 festgelegten Pokémon laden
      const pokemonPromises = POKEMON_IDS.map(id => 
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(res => res.json())
      );
      
      const pokemonData = await Promise.all(pokemonPromises);
      
      // In unser Karten-Format umwandeln
      const newCards = pokemonData.map(pokemon => ({
        id: pokemon.id,
        imageUrl: pokemon.sprites.other['official-artwork'].front_default || 
                  pokemon.sprites.front_default,
        name: pokemon.name,
      }));
      
      // ZUFÄLLIG MISCHEN für den Start
      const shuffledCards = [...newCards].sort(() => Math.random() - 0.5);
      setCards(shuffledCards);
      setMessage('12 Pokémon geladen! Los geht\'s!');
    } catch (error) {
      console.error('Fehler beim Laden:', error);
      setMessage('Fehler beim Laden. Seite neu laden?');
    } finally {
      setIsLoading(false);
    }
  };

  // Beim ersten Laden Pokémon holen
  useEffect(() => {
    fetchPokemon();
  }, []);

  // Karten mischen (Reihenfolge ändern)
  const shuffleCards = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
  };

  const handleCardClick = (cardId) => {
    // Prüfen ob die Karte schonmal geklickt wurde
    if (clickedCardIds.includes(cardId)) {
      // DOPPELKLICK! 😱
      setMessage('💥 Doppelklick! Score zurück auf 0');
      setScore(0);
      setClickedCardIds([]);
      shuffleCards(); // Nur mischen, nicht neu laden!
    } else {
      // NEUE KARTE! 🎉
      const newScore = score + 1;
      setScore(newScore);
      setClickedCardIds([...clickedCardIds, cardId]);
      
      // Prüfen ob neuer Best Score
      if (newScore > bestScore) {
        setBestScore(newScore);
        setMessage('🏆 Neuer Rekord! 🏆');
      } else if (newScore === 12) {
        setMessage('🌟 PERFEKT! Alle 12 ohne Doppel! 🌟');
      } else {
        setMessage('✓ Weiter so!');
      }

      shuffleCards(); // Nach jedem Klick mischen
    }
  };

  const resetGame = () => {
    setScore(0);
    setClickedCardIds([]);
    setMessage('Neues Spiel!');
    shuffleCards(); // Nur mischen
  };

  return (
    <div className="game-container">
      {/* Header mit Scores */}
      <div className="game-header">
        <div className="game-title">
          Pokémon Memory
        </div>
        <div className="scores-container">
          <div className="score-box">
            <span className="score-label">Score:</span>
            <span className="score-value">{score}</span>
          </div>
          <div className="score-box best">
            <span className="score-label">Best:</span>
            <span className="score-value">{bestScore}</span>
          </div>
        </div>
      </div>

      {/* Status-Meldung */}
      <div className="game-message">
        {message}
      </div>

      {/* Lade-Anzeige oder Board */}
      {isLoading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Pokémon werden geladen...</div>
        </div>
      ) : (
        <div className="board">
          {cards.map(card => (
            <div 
              key={card.id} 
              className="card" 
              onClick={() => handleCardClick(card.id)}
            >
              <img 
                src={card.imageUrl} 
                alt={card.name}
                title={card.name.charAt(0).toUpperCase() + card.name.slice(1)} 
              />
            </div>
          ))}
        </div>
      )}

      {/* Gewinn-Meldung bei perfektem Spiel */}
      {score === 12 && !isLoading && (
        <div className="winner-message">
          <h2>🎉 MEISTER-TRAINER! 🎉</h2>
          <p>Du hast alle 12 Pokémon ohne Wiederholung gefunden!</p>
          <button className="reset-button" onClick={resetGame}>
            Nochmal spielen
          </button>
        </div>
      )}

      {/* Reset-Button */}
      {score > 0 && !isLoading && score !== 12 && (
        <div className="text-center mt-20">
          <button className="reset-button" onClick={resetGame}>
            Neu mischen
          </button>
        </div>
      )}
    </div>
  );
}

export default App;