const API_KEY = "96cbee99058531e8ccd79b809c0da8a3"; 
const BASE_URL = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BACK = "https://image.tmdb.org/t/p/original";

const moviesGrid = document.getElementById("movies-grid");
const seriesGrid = document.getElementById("series-grid");
const animationGrid = document.getElementById("animation-grid");
const foreignGrid = document.getElementById("foreign-grid");


const banner = document.getElementById("hero-banner");
const bannerTitle = document.getElementById("banner-title");
const bannerOverview = document.getElementById("banner-overview");


const modal = document.getElementById("modal");
const modalPoster = document.getElementById("modal-poster");
const modalTitle = document.getElementById("modal-title");
const modalRating = document.getElementById("modal-rating");
const modalOverview = document.getElementById("modal-overview");
const iframe = document.getElementById("trailer-iframe");
const videoContainer = document.getElementById("video-container");
const closeBtn = document.getElementById("close-btn");
const favBtn = document.getElementById("fav-btn");

let current;

let favs = JSON.parse(localStorage.getItem("favs")) || [];


function createCard(item, grid, rank){
  const card = document.createElement("div");
  card.classList.add("card");
  card.innerHTML = `
    ${rank!==undefined ? `<span class="rank">${rank+1}</span>` : ""}
    <img src="${IMG}${item.poster_path}">
    <h3>${item.title || item.name}</h3>
    <span class="rating">⭐ ${item.vote_average.toFixed(1)}</span>
    <p>${item.overview.substring(0,90)}...</p>
  `;
  card.onclick = () => openModal(item);
  grid.appendChild(card);
}


function openModal(m){
  current = m;
  modal.style.display = "flex";
  modalPoster.src = BACK + m.backdrop_path;
  modalTitle.textContent = m.title || m.name;
  modalRating.textContent = "⭐ " + m.vote_average.toFixed(1);
  modalOverview.textContent = m.overview.substring(0,250)+"...";
  videoContainer.style.display = "none";
  iframe.src = "";
}
closeBtn.onclick = () => { iframe.src=""; modal.style.display="none"; };
modal.onclick = e => { if(e.target===modal){ iframe.src=""; modal.style.display="none"; } };


modalPoster.onclick = async () => {
  const endpoints = [
    `${BASE_URL}/movie/${current.id}/videos?api_key=${API_KEY}&language=fr-FR`,
    `${BASE_URL}/movie/${current.id}/videos?api_key=${API_KEY}&language=en-US`
  ];

  let trailer = null;

  for (let url of endpoints) {
    const r = await fetch(url);
    const d = await r.json();
    trailer = d.results.find(v => v.type === "Trailer" && v.site === "YouTube");
    if (trailer) break;
  }

  if (trailer) {
    iframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
    videoContainer.style.display = "block";
    modalPoster.style.display = "none";
  } else {
    alert("Aucune bande-annonce trouvée pour ce film 😕");
  }
};



favBtn.onclick = ()=>{
  if(!favs.find(f=>f.id===current.id)){
    favs.push(current);
    localStorage.setItem("favs",JSON.stringify(favs));
    favBtn.textContent = "✅ Favori ajouté";
  }
};


async function loadMovies(){
  const r = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=fr-FR`);
  const d = await r.json();
  banner.style.backgroundImage = `url(${BACK}${d.results[0].backdrop_path})`;
  bannerTitle.textContent = d.results[0].title;
  bannerOverview.textContent = d.results[0].overview;
  d.results.slice(0,10).forEach((m,i)=>createCard(m,moviesGrid,i));
}
async function loadSeries(){
  const r = await fetch(`${BASE_URL}/tv/popular?api_key=${API_KEY}&language=fr-FR`);
  const d = await r.json();
  d.results.slice(0,10).forEach(s=>createCard(s,seriesGrid));
}
async function loadAnimation(){
  const r = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=16&language=fr-FR`);
  const d = await r.json();
  d.results.slice(0,10).forEach(a=>createCard(a,animationGrid));
}
async function loadForeign(){
  const r = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=vote_count.desc&language=fr-FR`);
  const d = await r.json();
  d.results.slice(0,10).forEach(f=>createCard(f,foreignGrid));
}


const form = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

form.onsubmit = async(e)=>{
  e.preventDefault();
  const q = searchInput.value.trim();
  if(!q) return;
  
  moviesGrid.innerHTML = "<p>Recherche...</p>";
  seriesGrid.innerHTML = "<p>Recherche...</p>";
  animationGrid.innerHTML = "<p>Recherche...</p>";

  Promise.all([
    searchMovie(q),
    searchSeries(q),
    searchAnimation(q)
  ]);
};

async function searchMovie(q){
  const r = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&language=fr-FR`);
  const d = await r.json();
  moviesGrid.innerHTML = "";
  d.results.slice(0,10).forEach((m,i)=>createCard(m,moviesGrid,i));
}
async function searchSeries(q){
  const r = await fetch(`${BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(q)}&language=fr-FR`);
  const d = await r.json();
  seriesGrid.innerHTML = "";
  d.results.slice(0,10).forEach(s=>createCard(s,seriesGrid));
}
async function searchAnimation(q){
  const r = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&with_genres=16&query=${encodeURIComponent(q)}&language=fr-FR`);
  const d = await r.json();
  animationGrid.innerHTML = "";
  d.results.slice(0,10).forEach(a=>createCard(a,animationGrid));
}


loadMovies();
loadSeries();
loadAnimation();
loadForeign();




