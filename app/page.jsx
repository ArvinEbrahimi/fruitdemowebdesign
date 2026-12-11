"use client";

import { useState } from "react";
import SmoothieHero from "./smoothie-hero";
import { asset, flavors } from "./flavors";
import FruitFilm from "./fruit-film";

function FlavorCard({ flavor, onExplore }) {
  const [revealed, setRevealed] = useState(false);
  const [leading, supporting] = flavor.ingredients.filter((_, position) => position !== flavor.featuredImage);
  const featured = flavor.ingredientNames[flavor.featuredName];

  return (
    <article className="menu-card" data-flavor={flavor.id} aria-labelledby={`card-${flavor.id}`}>
      <div className="menu-art" data-revealed={revealed}>
        <span className="menu-art-word" aria-hidden="true">{flavor.fruit}</span>
        <img className="menu-fruit menu-fruit-lead" src={asset + leading} width="440" height="440" alt="" loading="lazy" />
        <img className="menu-fruit menu-fruit-support" src={asset + supporting} width="440" height="440" alt="" loading="lazy" />
        <img className="menu-cup" src={asset + flavor.hero} width="600" height="960" alt={`${flavor.name} smoothie`} loading="lazy" />
        <div className="menu-ingredient-reveal" aria-hidden="true">
          <img src={asset + flavor.ingredients[flavor.featuredImage]} width="440" height="440" alt="" loading="lazy" />
          <span>{featured}</span>
        </div>
        <button className="menu-reveal-toggle" type="button" aria-label={`Highlight ${featured.toLowerCase()} in ${flavor.name}`} aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
          <span aria-hidden="true" />
        </button>
      </div>
      <div className="menu-card-copy">
        <div className="menu-card-heading">
          <h3 id={`card-${flavor.id}`}>{flavor.fruit} <span>&amp; {flavor.pairing}</span></h3>
          <ul className="menu-tasting-notes" aria-label="Tasting notes">
            {flavor.tastingNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
        <p>{flavor.description}</p>
        <div className="menu-card-footer">
          <div>
            <h4>Featured ingredients</h4>
            <ul className="menu-ingredients">{flavor.ingredientNames.map((name) => <li key={name}>{name}</li>)}</ul>
          </div>
          <button className="menu-explore" type="button" onClick={onExplore} aria-label={`Explore this flavor: ${flavor.name}`}>
            Explore this flavor<span aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [index, setIndex] = useState(0);

  function exploreFlavor(next) {
    setIndex(next);
    const hero = document.getElementById("smoothie-hero");
    hero.focus({ preventScroll: true });
    hero.scrollIntoView({ block: "start" });
  }

  return (
    <main>
      <SmoothieHero index={index} onFlavorChange={setIndex} />
      <section className="smoothie-menu" id="flavors" aria-labelledby="menu-title" tabIndex={-1}>
        <div className="menu-inner">
          <div className="menu-heading">
            <h2 id="menu-title">Flavor menu</h2>
            <p>Four blends, from mellow peach and ginger to tart blackberry and vanilla.</p>
          </div>
          <div className="menu-grid">
            {flavors.map((flavor, position) => (
              <FlavorCard key={flavor.id} flavor={flavor} onExplore={() => exploreFlavor(position)} />
            ))}
          </div>
        </div>
      </section>
      <FruitFilm />
    </main>
  );
}
