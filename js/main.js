let allReviews = [];
let currentIndex = 0;
function getVisibleReviews() {
  return window.innerWidth <= 768 ? 1 : 3;
}

function createReviewElement(review) {
  const card = document.createElement('article');
  card.className = 'review-card';

  let starHTML = '';
  for (let i = 1; i <= 5; i++) {
    starHTML += i <= Number(review.rating) ? '★' : '☆';
  }

  const text = review.review || review.reviewText || '';
  const subtext = review.position || review.email || 'Customer';
  const dateText = review.date
    ? ` | ${new Date(review.date).toLocaleDateString()}`
    : '';

  card.innerHTML = `
    <h3>${review.name || 'Customer'}</h3>
    <small class="review-info">${subtext}${dateText}</small>
    <p>${text}</p>
    <div class="review-stars">${starHTML}</div>
  
  `;

  return card;
}

function renderReviews(reviewsList) {
  const slider = document.getElementById('review-slider');
  if (!slider) return;

  allReviews = reviewsList;
  slider.innerHTML = '';

  if (!allReviews.length) {
    slider.innerHTML = '<p>No reviews yet. Be the first to leave one!</p>';
    return;
  }

  allReviews.forEach(review => {
    slider.appendChild(createReviewElement(review));
  });

  currentIndex = 0;
  updateSlide();
}

let autoSlideInterval;

function updateSlide() {
    const slider = document.getElementById('review-slider');
    if (!slider) return;
    slider.style.transform = `translateX(-${currentIndex * (100 / getVisibleReviews())}%)`;
}

function nextSlide() {
    const maxIndex = Math.max(0, allReviews.length - getVisibleReviews());
    // Loop back to 0 when reaching the last review
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    updateSlide();
}

function prevSlide() {
    const maxIndex = Math.max(0, allReviews.length - getVisibleReviews());
    // Loop to the end if clicking previous on the first review
    currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    updateSlide();
}

function startAutoSlide() {
    stopAutoSlide(); // Prevent multiple timers from stacking
    autoSlideInterval = setInterval(nextSlide, 4000); // Slides every 4 seconds
}

function stopAutoSlide() {
    clearInterval(autoSlideInterval);
}

// Button controls (reset timer when clicked)
document.getElementById('next-btn')?.addEventListener('click', () => {
    nextSlide();
    startAutoSlide();
});

document.getElementById('prev-btn')?.addEventListener('click', () => {
    prevSlide();
    startAutoSlide();
});

// Pause auto-slide when hovering over the slider, resume when mouse leaves
const sliderContainer = document.querySelector('.slider-controls');
sliderContainer?.addEventListener('mouseenter', stopAutoSlide);
sliderContainer?.addEventListener('mouseleave', startAutoSlide);

// Start auto-sliding when the page loads
startAutoSlide();


async function loadReviews() {
  let mysqlReviews = [];
  try {
  const response = await fetch('/api/reviews'); // your endpoint that reads from MySQL
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  const data = await response.json();
  mysqlReviews = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error loading MySQL reviews:', error);
  }
  const extraReviews = [
    { name: 'Alex', rating: 5, review: 'Great service!', position: 'Customer' },
    { name: 'Sam', rating: 4, review: 'Really helpful.', position: 'Customer' }
  ];

  renderReviews([...mysqlReviews, ...extraReviews]);
}


loadReviews();



// 4. Interactive star rating selection
const stars = document.querySelectorAll('#star-rating span');
const ratingDisplay = document.getElementById('rating-value');

function updateStars(rating) {
  stars.forEach(star => {
    if (parseInt(star.getAttribute('data-value')) <= rating) {
      star.textContent = '★';
    } else {
      star.textContent = '☆';
    }
  });
  if (ratingDisplay) ratingDisplay.textContent = rating;
}

stars.forEach(star => {
  star.addEventListener('click', () => {
    const value = parseInt(star.getAttribute('data-value'));
    updateStars(value);
  });
});

// 5. Fetch existing reviews from your backend on page load
async function loadReviews() {
  try {
    const response = await fetch('https://losfade.onrender.com/api/reviews');
    if (!response.ok) throw new Error('Failed to fetch reviews');

    allReviews = await response.json();

    // Sort newest first if a date column exists
    if (allReviews.length > 0 && allReviews[0].date) {
      allReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    renderReviews(allReviews);
  } catch (error) {
    console.error('Error loading reviews:', error);
  }
}

// 6. Submit new review and automatically display it in the container
document.getElementById('reviewForm')?.addEventListener('submit', async function (e) {
  e.preventDefault();

  const name = document.getElementById('name').value;
  const review = document.getElementById('reviewText').value;
  const rating = parseInt(document.getElementById('rating-value').textContent) || 5;
  const positionInput = document.getElementById('position');
  const position = positionInput ? positionInput.value : 'Customer';

  const newReview = {
    name,
    position,
    review,
    rating
  };

  try {
    const response = await fetch('https://losfade.onrender.com/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReview)
    });

    if (!response.ok) throw new Error('Failed to save review');

    // Reload reviews from database so the new one appears immediately
    await loadReviews();

    // Reset the form and stars
    document.getElementById('reviewForm').reset();
    updateStars(0);
  } catch (error) {
    console.error('Error submitting review:', error);
    alert('Could not submit review. Check your server connection.');
  }
});

// Initialize reviews when the page opens
loadReviews();

//FOR handling star rating interactions AND REVIEWS 
const reviewCards = document.getElementById('review-cards');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

if (reviewCards && prevBtn && nextBtn) {
  nextBtn.addEventListener('click', () => {
    reviewCards.scrollBy({ left: reviewCards.clientWidth, behavior: 'smooth' });
  });

  prevBtn.addEventListener('click', () => {
    reviewCards.scrollBy({ left: -reviewCards.clientWidth, behavior: 'smooth' });
  });
}

//for collage slide
const albumSwiper = new Swiper('.album-photo-container', {
  loop: true,
  speed: 3000, 
  spaceBetween: 20, // space between slides
  autoplay: {
    delay: 8000, //Auto-slides every 3 seconds 
    disableOnInteraction: false,
  },
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
});

//for hamburger menu

const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if(hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  //automatically close the nav menu when a link is clicke
  document.querySelectorAll('.nav-item a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });
}


