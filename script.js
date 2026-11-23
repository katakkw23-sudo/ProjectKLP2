var filterButtons = document.querySelectorAll(".filter-btn");
var menuCards = document.querySelectorAll(".menu-card");

for (var i = 0; i < filterButtons.length; i++) {
	filterButtons[i].addEventListener("click", function () {
		var selectedFilter = this.dataset.filter;

		for (var j = 0; j < filterButtons.length; j++) {
			filterButtons[j].classList.remove("active");
		}
		this.classList.add("active");

		for (var k = 0; k < menuCards.length; k++) {
			var categories = menuCards[k].dataset.category.split(",");
			menuCards[k].hidden = selectedFilter !== "semua" && categories.indexOf(selectedFilter) === -1;
		}
	});
}

var productGrid = document.querySelector(".product-grid");
var cartItems = document.querySelector(".cart-items");

if (productGrid && cartItems) {
	var cart = [];
	var deliveryForm = document.querySelector(".delivery-form");
	var deliverySelect = deliveryForm.querySelector('[name="delivery"]');
	var orderButton = document.querySelector(".order-button");
	var shippingFee = 8000;

	function formatRupiah(amount) {
		return "Rp " + amount.toLocaleString("id-ID");
	}

	function renderCart() {
		var subtotal = 0;
		var cartHtml = "";

		if (cart.length === 0) {
			cartHtml = '<p class="empty-cart">Belum ada menu yang dipilih.</p>';
		}

		for (var i = 0; i < cart.length; i++) {
			var item = cart[i];
			subtotal += item.price * item.quantity;

			cartHtml += '<div class="summary-product d-flex">';
			cartHtml += '<img src="' + item.image + '" alt="' + item.name + '">';
			cartHtml += '<div class="summary-info">';
			cartHtml += '<h3>' + item.name + '</h3>';
			cartHtml += '<p>' + formatRupiah(item.price) + '</p>';
			cartHtml += '<div class="quantity d-flex">';
			cartHtml += '<button type="button" data-action="kurang" data-index="' + i + '" aria-label="Kurangi ' + item.name + '">-</button>';
			cartHtml += '<span>' + item.quantity + '</span>';
			cartHtml += '<button type="button" data-action="tambah" data-index="' + i + '" aria-label="Tambah ' + item.name + '">+</button>';
			cartHtml += '</div></div>';
			cartHtml += '<button class="delete-button" type="button" data-action="hapus" data-index="' + i + '">Hapus</button>';
			cartHtml += '</div>';
		}

		cartItems.innerHTML = cartHtml;

		var currentShippingFee = deliverySelect.value === "kurir" ? shippingFee : 0;
		document.querySelector(".subtotal").textContent = formatRupiah(subtotal);
		document.querySelector(".shipping-cost").textContent = formatRupiah(currentShippingFee);
		document.querySelector(".total-price-value").textContent = formatRupiah(subtotal + currentShippingFee);
	}

	productGrid.addEventListener("click", function (event) {
		if (!event.target.classList.contains("add-to-cart")) {
			return;
		}

		var product = event.target.closest(".product-card");
		var existingItem = null;

		for (var i = 0; i < cart.length; i++) {
			if (cart[i].name === product.dataset.name) {
				existingItem = cart[i];
				break;
			}
		}

		if (existingItem !== null) {
			existingItem.quantity += 1;
		} else {
			cart.push({
				name: product.dataset.name,
				price: Number(product.dataset.price),
				image: product.dataset.image,
				quantity: 1
			});
		}

		renderCart();
	});

	cartItems.addEventListener("click", function (event) {
		var action = event.target.dataset.action;
		var index = Number(event.target.dataset.index);

		if (action === "tambah") {
			cart[index].quantity += 1;
		} else if (action === "kurang") {
			cart[index].quantity -= 1;
			if (cart[index].quantity === 0) {
				cart.splice(index, 1);
			}
		} else if (action === "hapus") {
			cart.splice(index, 1);
		} else {
			return;
		}

		renderCart();
	});

	deliverySelect.addEventListener("change", renderCart);

	orderButton.addEventListener("click", function () {
		if (cart.length === 0) {
			alert("Pilih menu terlebih dahulu.");
			return;
		}

		if (!deliveryForm.reportValidity()) {
			return;
		}

		var message = "Halo GulaKopi, saya ingin memesan:\n";
		var subtotal = 0;

		for (var i = 0; i < cart.length; i++) {
			var item = cart[i];
			var itemTotal = item.price * item.quantity;
			subtotal += itemTotal;
			message += item.name + " x" + item.quantity + " - " + formatRupiah(itemTotal) + "\n";
		}

		var currentShippingFee = deliverySelect.value === "kurir" ? shippingFee : 0;
		var customerName = deliveryForm.elements["customer-name"].value;
		var address = deliveryForm.elements.address.value;
		var phone = deliveryForm.elements.phone.value;
		var delivery = deliverySelect.value === "kurir" ? "Kurir" : "Ambil di Tempat";
		var payment = document.querySelector('input[name="payment"]:checked').value;

		message += "Subtotal: " + formatRupiah(subtotal) + "\n";
		message += "Ongkos kirim: " + formatRupiah(currentShippingFee) + "\n";
		message += "Total: " + formatRupiah(subtotal + currentShippingFee) + "\n";
		message += "Nama: " + customerName + "\n";
		message += "Alamat: " + address + "\n";
		message += "Nomor HP: " + phone + "\n";
		message += "Pengiriman: " + delivery + "\n";
		message += "Pembayaran: " + payment;

		window.open("https://wa.me/6285965926566?text=" + encodeURIComponent(message), "_blank");
	});

	renderCart();
}
