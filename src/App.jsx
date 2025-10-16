import React, { useState } from "react";
import "./App.css";

const rooms = [
  { id: "conference", name: "Conference Room", capacity: 15, price: 1500, image: "/images/conf-room.jpg" },
  { id: "auditorium", name: "Auditorium Hall", capacity: 200, price: 5500, image: "/images/audit-hall.jpg" },
  { id: "presentation", name: "Presentation Room", capacity: 50, price: 3500, image: "/images/presentation-room.jpg" },
  { id: "large", name: "Large Meeting Room", capacity: 100, price: 1000, image: "/images/large-meeting-room.jpg" },
  { id: "small", name: "Small Meeting Room", capacity: 10, price: 800, image: "/images/small-meeting-room.jpg" }
];

const addons = [
  { id: "projector", name: "Projector", price: 200, image: "/images/projector.jpg" },
  { id: "speaker", name: "Speaker", price: 35, image: "/images/speaker.jpg" },
  { id: "microphone", name: "Microphone", price: 45, image: "/images/mic.jpg" },
  { id: "whiteboard", name: "Whiteboard", price: 80, image: "images/whtboard.jpg" },
  { id: "signage", name: "Signage", price: 80, image: "/images/signage.jpg" }
];

const meals = [
  { id: "breakfast", name: "Breakfast", price: 50 },
  { id: "lunch", name: "Lunch", price: 65 },
  { id: "dinner", name: "Dinner", price: 70 },
  { id: "hightea", name: "High Tea", price: 25 }
];

export default function App() {
  const [page, setPage] = useState("landing");
  const [roomSelection, setRoomSelection] = useState({});
  const [addonSelection, setAddonSelection] = useState({});
  const [mealSelection, setMealSelection] = useState({});
  const [numPeople, setNumPeople] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const updateCount = (setFunc, id, delta, items) => {
  setFunc(prev => {
    const current = prev[id] || 0;
    const item = items.find(i => i.id === id);
    const capacity = item?.capacity || Infinity; // if no capacity (like add-ons), no limit
    const newCount = current + delta;

    if (newCount < 0) return { ...prev, [id]: 0 };
    if (newCount > capacity) return { ...prev, [id]: capacity };
    return { ...prev, [id]: newCount };
  });
};


  const toggleMeal = id => setMealSelection(prev => ({ ...prev, [id]: !prev[id] }));

  const calcSubtotal = (items, selection, perPerson = false) =>
    items.reduce(
      (sum, item) =>
        perPerson
          ? sum + (selection[item.id] ? numPeople * item.price : 0)
          : sum + ((selection[item.id] || 0) * item.price),
      0
    );

  const roomTotal = calcSubtotal(rooms, roomSelection);
  const addonTotal = calcSubtotal(addons, addonSelection);
  const mealTotal = calcSubtotal(meals, mealSelection, true);
  const total = roomTotal + addonTotal + mealTotal;

  // --- FULLSCREEN LANDING (isolated by wrapper .landing-page)
  if (page === "landing") {
    return (
      <div className="landing-page">
        <div className="landing-container">
          <div className="landing-content">
            <h1>Conference Expense Planner</h1>
            <p>Plan your next major event with us!</p>
            <button className="btn-start" onClick={() => setPage("venue")}>
              Get Started
            </button>
          </div>

          <div className="landing-description">
            {[
              "Welcome to BudgetEase Solutions, your trusted partner in simplifying budget management and financial solutions.",
              "With a commitment to efficiency and innovation, we empower individuals and businesses to take control of their finances and achieve their goals with ease.",
              "At BudgetEase Solutions, our mission is to make budgeting effortless and accessible for everyone."
            ].map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  
  return (
    <div className="app-container">
      <header className="header-nav">
        <h2 className="logo" onClick={() => setPage("landing")}>Conference Expense Planner</h2>
        <nav className="nav-links">
          {["venue", "addons", "meals"].map(section => (
            <button key={section} className={`menu ${page === section ? "active-menu" : ""}`} onClick={() => setPage(section)}>
              {section.charAt(0).toUpperCase() + section.slice(1)}
            </button>
          ))}
          <button className="details" onClick={() => setShowModal(true)}>Show Details</button>
        </nav>
      </header>

      {page === "venue" ? (
        <Section title="Venue Room Selection" items={rooms} selection={roomSelection} update={(id, delta) => updateCount(setRoomSelection, id, delta, rooms)} total={roomTotal} type="room" />
      ) : page === "addons" ? (
        <Section title="Add-ons" items={addons} selection={addonSelection} update={(id, delta) => updateCount(setAddonSelection, id, delta)} total={addonTotal} type="addon" />
      ) : (
        <MealSection meals={meals} mealSelection={mealSelection} toggleMeal={toggleMeal} numPeople={numPeople} setNumPeople={setNumPeople} total={mealTotal} />
      )}

      {showModal && (
        <ModalSummary
          rooms={rooms}
          addons={addons}
          meals={meals}
          roomSelection={roomSelection}
          addonSelection={addonSelection}
          mealSelection={mealSelection}
          numPeople={numPeople}
          total={total}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

/* -------- Reusable Components (unchanged) -------- */

const Section = ({ title, items, selection, update, total, type }) => (
  <section className={`${type}-section`}>
    <h3 className="section-title">{title}</h3>
    <div className={`${type}-grid`}>
      {items.map(item => (
        <div key={item.id} className={`${type}-card`}>
          <img src={item.image} alt={item.name} className="card-image" onError={e => (e.target.src = "https://via.placeholder.com/150x100?text=No+Image")} />
          <div className="card-info">
            <strong>{item.name}</strong><br />
            {type === "room" && <>Capacity: {item.capacity}<br /></>}
            Price: ${item.price}<br />
            <div className="quantity-controls">
              <button onClick={() => update(item.id, 1)}>+</button>
              <span>{selection[item.id] || 0}</span>
              <button onClick={() => update(item.id, -1)}>-</button>
            </div>
          </div>
        </div>
      ))}
    </div>

    {total > 0 && (
      <div className={`${type}-subtotal-box`}>
        <h4>{title} Subtotal</h4>
        <p>${total}</p>
      </div>
    )}
  </section>
);

const MealSection = ({ meals, mealSelection, toggleMeal, numPeople, setNumPeople, total }) => (
  <section className="meal-section">
    <h3 className="section-title">Meal Selection</h3>
    <label className="label1">
      Number of People:
      <input type="number" value={numPeople} min={1} onChange={e => setNumPeople(parseInt(e.target.value || "1"))} />
    </label>

    <div className="meal-grid">
      {meals.map(meal => (
        <label key={meal.id} className="meal-card">
          <input type="checkbox" checked={mealSelection[meal.id] || false} onChange={() => toggleMeal(meal.id)} />
          {meal.name} (${meal.price} per person)
        </label>
      ))}
    </div>

    {total > 0 && (
      <div className="meal-subtotal-box">
        <h4>Meals Subtotal</h4>
        <p>${total}</p>
      </div>
    )}
  </section>
);

const ModalSummary = ({ rooms, addons, meals, roomSelection, addonSelection, mealSelection, numPeople, total, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content" onClick={e => e.stopPropagation()}>
      <h3>Summary</h3>
      <table className="summary-table">
        <thead>
          <tr><th>Name</th><th>Unit Cost</th><th>Quantity</th><th>Total Cost</th></tr>
        </thead>
        <tbody>
          {[...rooms, ...addons].map(item =>
            (roomSelection[item.id] || addonSelection[item.id]) > 0 ? (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>${item.price}</td>
                <td>{roomSelection[item.id] || addonSelection[item.id]}</td>
                <td>${(roomSelection[item.id] || addonSelection[item.id]) * item.price}</td>
              </tr>
            ) : null
          )}
          {meals.map(meal =>
            mealSelection[meal.id] ? (
              <tr key={meal.id}>
                <td>{meal.name}</td>
                <td>${meal.price}</td>
                <td>{numPeople}</td>
                <td>${numPeople * meal.price}</td>
              </tr>
            ) : null
          )}
        </tbody>
      </table>
      <h4>Total Cost: ${total}</h4>
      <button onClick={onClose}>Close</button>
    </div>
  </div>
);
