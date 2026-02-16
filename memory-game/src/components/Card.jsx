import React from 'react'


function Card({ imageUrl, onClick, cardId }) {
  return (
    <div className="card" onClick={() => onClick(cardId)}>
      <img src={imageUrl} alt="memory card" />
    </div>
  );
}

export default Card;
