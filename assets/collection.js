/*
 * Collection page helpers: sliders and load more.
 * Filtering, sorting, category tabs and the filter panel are handled by
 * collection-page.js.
 */

$(document).ready(function () {
  if ($('.product-recommendations').length) {
    $('.product-recommendations .recommendation-slider').each(function () {
      let $section = $(this);
      let $sectionRecommendation = $('.collection-recommendation-section');

      new Swiper(this, {
        slidesPerView: 4,
        spaceBetween: 15,
        allowTouchMove: true,
        loop: true,
        navigation: {
          nextEl: $sectionRecommendation.find('.float-nav .owl-next')[0],
          prevEl: $sectionRecommendation.find('.float-nav .owl-prev')[0],
        },
        breakpoints: {
          1524: {
            slidesPerView: 4,
          },
          1024: {
            slidesPerView: 4,
          },
          768: {
            slidesPerView: 2,
          },
          0: {
            slidesPerView: 2,
            spaceBetween: 10,
          },
        },
      });
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const contentSwiper = new Swiper(".content-swiper", {
    direction: "vertical",
    slidesPerView: 2.5,
    centeredSlides: true,
    speed: 700,
    spaceBetween: 50,
    allowTouchMove: false, // controlled by scroll
  });

  const section = document.querySelector(".collection-vertical-slider-section");
  const images = document.querySelectorAll(".image-slider-container .image-item");
  const totalSlides = images.length;

  document.addEventListener("scroll", function () {
    if (!section) return;

    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const scrollable = sectionHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY - sectionTop) / scrollable : 0;

    const clamped = Math.max(0, Math.min(1, progress));
    const index = Math.min(Math.floor(clamped * totalSlides), totalSlides - 1);

    // Update Swiper active slide
    contentSwiper.slideTo(index);

    // Crossfade left-side images
    images.forEach((img, i) => {
      img.style.opacity = i === index ? 1 : 0;
      img.style.transition = "opacity 0.6s ease";
    });
  });
});

$(document).on('click', '.load-more-btn', function (e) {
  e.preventDefault();

  const $btn = $(this);
  const nextUrl = $btn.data('next-url');
  if (!nextUrl) return;

  $btn.text('Loading...').prop('disabled', true);

  $.ajax({
    type: "GET",
    url: nextUrl,
    success: function (data) {
      const $data = $(data);

      // Get new products from next page
      const newProducts = $data.find('.main-collection-product-list .products');

      if (newProducts.length > 0) {
        const existingCount = $('.main-collection-product-list .products-row > .products').length;
        newProducts.each(function (index) {
          this.style.setProperty('--collection-product-order', existingCount + index + 1);
        });
        // Append new products
        $('.main-collection-product-list .products-row').append(newProducts);

        if (window.applySwatchFallbacks) {
          window.applySwatchFallbacks(document.querySelector('.main-collection-product-list .products-row') || document);
        }

        // Update product count
        const totalText = $data.find('.product-count-text').text();
        // Extract total number safely (last number)
        const totalMatch = totalText.match(/(\d+)\s*products?/i);
        const totalProducts = totalMatch ? parseInt(totalMatch[1], 10) : $('.main-collection-product-list .products').length;

        const currentCount = $('.main-collection-product-list .products').length;
        $('.current-range').text(`1–${currentCount}`);

        console.log(`Loaded ${newProducts.length} items, showing ${currentCount} of ${totalProducts}`);
      }

      // Handle next page
      const nextUrlData = $data.find('.load-more-btn').data('next-url');
      if (nextUrlData) {
        $btn.data('next-url', nextUrlData).text('Load More').prop('disabled', false);
      } else {
        $btn.hide(); // no more pages
      }
      document.dispatchEvent(new CustomEvent("swym:collections-loaded"));
    },
    error: function () {
      console.error("Error loading more products.");
      $btn.text('Load More').prop('disabled', false);
    },
  });
});

if ($('.main-collection-page').length) {
  $(window).on('scroll', function () {
    const $btn = $('.load-more-btn:visible').last();
    if ($btn.length && !$btn.prop('disabled')) {
      const scrollBottom = $(window).scrollTop() + $(window).height();
      const listBottom = $('.main-collection-page .main-collection-product-list').offset().top + $('.main-collection-page .main-collection-product-list').outerHeight();

      // When user reaches near the end (e.g., within 150px)
      if (scrollBottom + 150 >= listBottom) {
        $btn.trigger('click');
      }
    }
  });
}

if ($('.collection-list-section').length) {
  $('.collection-list-section .collection-list-slider').each(function () {
    let $section = $(this);

    new Swiper(this, {
      slidesPerView: 2.15,
      spaceBetween: 10,
      allowTouchMove: true,
      loop: true,
      pagination: {
        el: $section.find('.swiper-pagination')[0],
        clickable: true,
      },
    });
  });
}

if ($('.collection-list-v2-section').length) {
  $('.collection-list-v2-section .collection-list-slider-v2').each(function () {
    let $section = $(this);

    new Swiper(this, {
      slidesPerView: 2.15,
      spaceBetween: 10,
      allowTouchMove: true,
      loop: true,
      pagination: {
        el: $section.find('.swiper-pagination')[0],
        clickable: true,
      },
    });
  });
}

if ($('.collection-vertical-slider-section').length) {
  $('.collection-vertical-slider-section .collection-vertical-slider').each(function () {
    let $section = $(this);

    new Swiper(this, {
      slidesPerView: 1,
      spaceBetween: 10,
      allowTouchMove: true,
      loop: true,
      autoHeight: true,
      navigation: {
        nextEl: $section.find('.float-nav .owl-next')[0],
        prevEl: $section.find('.float-nav .owl-prev')[0],
      },
      pagination: {
        el: $section.find('.swiper-pagination')[0],
        clickable: true,
      },
    });
  });
}
