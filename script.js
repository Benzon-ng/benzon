const navItems = document.querySelectorAll(".nav-item");


navItems.forEach(function (item) {
  item.addEventListener("click", function () {
    navItems.forEach(function (other) {
      other.classList.remove("active");
    });
    item.classList.add("active");
  });
});


window.addEventListener("hashchange", function () {
  const current = location.hash || "#homePage";

  navItems.forEach(function (item) {
    item.classList.remove("active");

    if (item.getAttribute("href") === current) {
      item.classList.add("active");
    }
  });
});
