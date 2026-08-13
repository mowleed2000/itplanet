(function () {
    'use strict';

    var currentCategory = 'All Products';

    function encodeImagePath(path) {
        return path.split('/').map(function (part, i) {
            return i === 0 ? part : encodeURIComponent(part);
        }).join('/');
    }

    function buildProductSummary(product) {
        if (product.flavors && product.flavors.length) {
            return 'Available Flavors: ' + product.flavors.slice(0, 3).join(', ');
        }
        if (product.variants && product.variants.length) {
            return product.variants.slice(0, 3).join(' • ');
        }
        return 'Call store for price & stock at 134 Uxbridge Rd, London W12 8AA';
    }

    function buildActionHtml(product, index) {
        var html = '<a href="tel:02087439142" class="btn-call-shop"><i class="fa-solid fa-phone"></i> CALL STORE FOR PRICE & STOCK</a>';
        if (product.flavors && product.flavors.length) {
            html += '<button type="button" onclick="openFlavorModal(' + index + ')" class="btn-view-flavors"><i class="fa-solid fa-eye"></i> VIEW AVAILABLE FLAVORS</button>';
        }
        return html;
    }

    function hydrateCatalogueImages() {
        var images = document.querySelectorAll('#catalogueGrid img[data-src]');
        if (!images.length) return;

        function loadImg(img) {
            var src = img.getAttribute('data-src');
            if (!src || img.getAttribute('src') === src) return;
            img.setAttribute('src', src);
            img.removeAttribute('data-src');
        }

        if (!('IntersectionObserver' in window)) {
            images.forEach(loadImg);
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                loadImg(entry.target);
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '200px 0px', threshold: 0.01 });

        images.forEach(function (img) {
            // Only observe visible cards; hidden filtered cards wait until shown
            var card = img.closest('.catalogue-card');
            if (card && card.style.display === 'none') return;
            observer.observe(img);
        });

        window.__catalogueImageObserver = observer;
    }

    function renderCatalogue() {
        var grid = document.getElementById('catalogueGrid');
        if (!grid || typeof productsData === 'undefined') return;

        var fragment = document.createDocumentFragment();

        productsData.forEach(function (product, index) {
            var card = document.createElement('div');
            card.className = 'catalogue-card';
            card.setAttribute('data-category', product.category);
            card.setAttribute('data-name', product.name.toLowerCase());

            card.innerHTML =
                '<div class="catalogue-card-image">' +
                    '<span class="category-tag-badge">' + product.category + '</span>' +
                    '<img data-src="' + encodeImagePath(product.image) + '" alt="' + product.name.replace(/"/g, '&quot;') + '" loading="lazy" decoding="async">' +
                '</div>' +
                '<div class="catalogue-card-content">' +
                    '<h3>' + product.name + '</h3>' +
                    '<p class="product-summary-text">' + buildProductSummary(product) + '</p>' +
                    buildActionHtml(product, index) +
                    '<span class="in-stock-badge">In stock</span>' +
                '</div>';

            fragment.appendChild(card);
        });

        grid.innerHTML = '';
        grid.appendChild(fragment);
        hydrateCatalogueImages();
    }

    function selectCategory(cat, el) {
        currentCategory = cat;
        document.querySelectorAll('.sidebar-nav-item').forEach(function (item) {
            item.classList.remove('active');
        });
        if (el) {
            el.classList.add('active');
        }
        filterProducts();
    }

    function filterProducts() {
        var searchInput = document.getElementById('catalogueSearch');
        var query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        var cards = document.querySelectorAll('.catalogue-card');

        cards.forEach(function (card) {
            var catMatch = currentCategory === 'All Products' || card.getAttribute('data-category') === currentCategory;
            var nameMatch = (card.getAttribute('data-name') || '').includes(query);
            card.style.display = catMatch && nameMatch ? 'flex' : 'none';
        });
        hydrateCatalogueImages();
    }

    function openFlavorModal(index) {
        if (typeof productsData === 'undefined') return;
        var product = productsData[index];
        if (!product) return;

        var modalImg = document.getElementById('modalImg');
        var modalCat = document.getElementById('modalCat');
        var modalTitle = document.getElementById('modalTitle');
        var chipsWrap = document.getElementById('modalChips');
        var modal = document.getElementById('flavorModal');

        if (!modalImg || !modalCat || !modalTitle || !chipsWrap || !modal) return;

        modalImg.src = encodeImagePath(product.image);
        modalCat.innerText = product.category;
        modalTitle.innerText = product.name;

        chipsWrap.innerHTML = '';
        var flavors = product.flavors && product.flavors.length ? product.flavors : ['Popular In-Store Flavor Selection'];
        flavors.forEach(function (flavor) {
            var chip = document.createElement('span');
            chip.className = 'flavor-chip-tag';
            chip.innerText = flavor;
            chipsWrap.appendChild(chip);
        });

        modal.style.display = 'flex';
    }

    function closeFlavorModal() {
        var modal = document.getElementById('flavorModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    window.selectCategory = selectCategory;
    window.filterProducts = filterProducts;
    window.openFlavorModal = openFlavorModal;
    window.closeFlavorModal = closeFlavorModal;

    window.addEventListener('click', function (e) {
        var modal = document.getElementById('flavorModal');
        if (modal && e.target === modal) {
            closeFlavorModal();
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        if (!document.getElementById('catalogueGrid')) return;

        renderCatalogue();

        var params = new URLSearchParams(window.location.search);
        var category = params.get('category');
        if (!category) return;

        var targetCategory = category;
        if (category === 'Laptops' || category === 'Tablets & Laptops') targetCategory = 'Laptops';
        if (category === 'Vapes' || category === 'Vapes & Pod Systems') targetCategory = 'Vape Kits';
        if (category === 'Accessories') targetCategory = 'Tech Accessories';
        if (category === 'Smartphones') targetCategory = 'Smartphones';

        var foundItem = null;
        document.querySelectorAll('.sidebar-nav-item').forEach(function (item) {
            var label = (item.textContent || '').replace(/\s+/g, ' ').trim();
            if (label.indexOf(targetCategory) !== -1) {
                foundItem = item;
            }
        });

        if (foundItem) {
            selectCategory(targetCategory, foundItem);
        }
    });
})();
