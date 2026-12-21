import themeMode from "../../controllers/sidebar/fnThemeMode.js";
import themeColor from "../../controllers/sidebar/fnThemeColor.js";
import backgroundTheme from "../../controllers/sidebar/fnBackgroundTheme.js";
import fontSize from "../../controllers/sidebar/fnFontScale.js";
import sectionLanguage from "../../controllers/sidebar/fnChangeLanguage.js";
import sectionNav from "../../controllers/sidebar/fnSectionNav.js";
import { openSettingsModal } from "../../controllers/settings/settings.controller.js";
import { keepScrollbarSpace, releaseScrollbarSpace } from "../../utils/scrollLock.js";

export default function SidebarController() {
  const overlay = document.querySelector(".sidebar-overlay");
  const sidebar = document.querySelector(".sidebar");
  const openButton = document.querySelector(".navbar .btn");
  const closeButton = document.querySelector(".sidebar-header .btn-close");
  const expandToggle = sidebar?.querySelector(".sidebar-expand");
  const submenu = sidebar?.querySelector(".sidebar-submenu");
  let focusBeforeOpen = null;

  function setSubmenuOpen(isOpen) {
    if (!expandToggle || !submenu) return;

    submenu.classList.toggle("is-open", isOpen);
    expandToggle.setAttribute("aria-expanded", String(isOpen));
  }

  function setBackgroundInert(inert) {
    document.querySelectorAll('.saltar, .navbar, .main-layout, .main-content, .footer, .modal-dialog')
      .forEach((element) => {
        element.inert = inert;
      });
  }

  function setSidebarInert(inert) {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      sidebar.inert = inert;
    }
  }

  function openMenu() {
    if (!sidebar || !overlay) return;

    sidebar.classList.add("active");
    overlay.classList.add("active");
    keepScrollbarSpace(() => {
      document.body.style.overflow = "hidden";
    });
    openButton?.setAttribute("aria-expanded", "true");

    if (submenu?.querySelector(".sidebar-item.active")) {
      setSubmenuOpen(true);
    }

    setBackgroundInert(true);
    setSidebarInert(false);
    focusBeforeOpen = document.activeElement === document.body ? openButton : document.activeElement;
    closeButton?.focus();
  }

  function closeMenu() {
    if (!sidebar || !overlay) return;

    sidebar.classList.remove("active");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
    releaseScrollbarSpace();
    openButton?.setAttribute("aria-expanded", "false");
    setBackgroundInert(false);
    setSidebarInert(true);

    (focusBeforeOpen ?? openButton)?.focus();
    focusBeforeOpen = null;
  }

  setSidebarInert(true);

  openButton?.addEventListener("click", openMenu);

  closeButton?.addEventListener("click", closeMenu);

  overlay?.addEventListener("click", closeMenu);

  expandToggle?.addEventListener("click", () => {
    setSubmenuOpen(!submenu?.classList.contains("is-open"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar?.classList.contains("active")) {
      closeMenu();
    }
  });

  sidebar?.querySelectorAll(".sidebar-item[data-target]").forEach((item) => {
    item.addEventListener("click", () => {
      const target = document.getElementById(item.dataset.target);

      closeMenu();
      target?.scrollIntoView({ block: "start" });
    });
  });

  sidebar?.querySelectorAll(".sidebar-item[href]").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  sidebar?.querySelector(".btn-settings")?.addEventListener("click", () => {
    closeMenu();
    openSettingsModal();
  });

  sectionNav();

  themeMode();

  sectionLanguage();

  themeColor();

  backgroundTheme();

  fontSize();
}
