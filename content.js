// Favro Fireworks Content Script

class FavroFireworks {
  constructor() {
    // Track drag state for Favro's custom drag system
    this.draggedCard = null;
    this.draggedCardId = null;
    this.isDragging = false;
    this.mouseDownCard = null;
    this.dragStartTime = null;
    this.mouseDownPosition = null;

    // Throttling for mousemove events
    this.lastMoveCheck = 0;
    this.moveCheckInterval = 50; // ms

    // Store bound handlers for proper cleanup
    this.boundHandlers = {
      mouseDown: this.handleMouseDown.bind(this),
      mouseMove: this.handleMouseMove.bind(this),
      mouseUp: this.handleMouseUp.bind(this),
      dragStart: this.handleDragStart.bind(this),
      dragEnd: this.handleDragEnd.bind(this),
    };

    this.init();
  }

  init() {
    // Wait for the page to load
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        this.setupDragListeners()
      );
    } else {
      this.setupDragListeners();
    }
  }

  setupDragListeners() {
    // Favro uses custom drag implementation, so we need to track mouse events
    // Look for cards with js-tap-hold-drag class
    document.addEventListener("mousedown", this.boundHandlers.mouseDown, true);
    document.addEventListener("mousemove", this.boundHandlers.mouseMove, true);
    document.addEventListener("mouseup", this.boundHandlers.mouseUp, true);

    // Also try standard drag events as backup
    document.addEventListener("dragstart", this.boundHandlers.dragStart, true);
    document.addEventListener("dragend", this.boundHandlers.dragEnd, true);
  }

  cleanup() {
    // Remove event listeners to prevent memory leaks
    document.removeEventListener(
      "mousedown",
      this.boundHandlers.mouseDown,
      true
    );
    document.removeEventListener(
      "mousemove",
      this.boundHandlers.mouseMove,
      true
    );
    document.removeEventListener("mouseup", this.boundHandlers.mouseUp, true);
    document.removeEventListener(
      "dragstart",
      this.boundHandlers.dragStart,
      true
    );
    document.removeEventListener("dragend", this.boundHandlers.dragEnd, true);
  }

  handleMouseDown(event) {
    // Check if we're clicking on a Favro card
    const card = this.findFavroCard(event.target);
    if (card) {
      this.mouseDownCard = card;
      // Store identifying information instead of just the element reference
      this.draggedCardId = this.getCardIdentifier(card);
      this.dragStartTime = Date.now();
      this.mouseDownPosition = { x: event.clientX, y: event.clientY };
    }
  }

  handleMouseMove(event) {
    // If we have a mouse down card and we're moving, this might be a drag
    if (this.mouseDownCard && !this.isDragging && this.mouseDownPosition) {
      // Throttle mousemove checks for better performance
      const now = Date.now();
      if (now - this.lastMoveCheck < this.moveCheckInterval) return;

      this.lastMoveCheck = now;

      // Check if we've moved enough distance to consider it a drag
      const deltaX = Math.abs(event.clientX - this.mouseDownPosition.x);
      const deltaY = Math.abs(event.clientY - this.mouseDownPosition.y);
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Consider it a drag if mouse has moved enough distance or been down long enough
      const timeSinceMouseDown = now - this.dragStartTime;
      if (distance > 5 || timeSinceMouseDown > 150) {
        this.isDragging = true;
        this.draggedCard = this.mouseDownCard;
      }
    }
  }

  handleMouseUp(event) {
    if (this.isDragging && this.draggedCardId) {
      // Wait a moment for Favro to update the DOM

      setTimeout(() => {
        // Find the card again by its identifier since the DOM element may have been recreated
        const currentCard = this.findCardById(this.draggedCardId);
        if (currentCard) {
          this.checkIfCardInDoneColumn(currentCard);
        }
        this.resetDragState();
      }, 500); // Longer delay for Favro's animations
    } else {
      // Just reset if we didn't drag
      this.resetDragState();
    }
  }

  findFavroCard(element) {
    // Traverse up to find a Favro card element
    let current = element;
    while (current && current !== document.body) {
      if (
        current.classList &&
        current.classList.contains("js-card-main") &&
        current.classList.contains("js-tap-hold-drag")
      ) {
        return current;
      }
      current = current.parentElement;
    }

    return null;
  }

  getCardIdentifier(cardElement) {
    // Get a unique identifier for the card that will persist after DOM changes
    // Look for the card's ID or unique content
    const cardContainer = cardElement.closest(".card");
    if (cardContainer && cardContainer.id) {
      return cardContainer.id;
    }

    // Try to find the card ID text (e.g., "BON-238890")
    const cardIdElement = cardElement.querySelector(
      ".cardfield-id .card-field-text"
    );
    if (cardIdElement) {
      return cardIdElement.textContent.trim();
    }

    // Fallback to title text
    const titleElement = cardElement.querySelector(".card-title-text");
    if (titleElement) {
      return titleElement.textContent.trim();
    }

    // Last resort - use element ID
    return cardElement.id || "unknown-card";
  }

  findCardById(cardId) {
    // Find a card by its identifier after DOM changes

    // First try to find by element ID
    if (cardId !== "unknown-card") {
      let element = document.getElementById(cardId);
      if (element) {
        return element;
      }
    }

    // Limit search scope to visible cards only for better performance
    const visibleCards = document.querySelectorAll(
      ".boardcolumn .js-card-main"
    );

    for (const card of visibleCards) {
      // Try to find by card ID text (BON-xxxxx format)
      const cardIdElement = card.querySelector(
        ".cardfield-id .card-field-text"
      );
      if (cardIdElement?.textContent.trim() === cardId) {
        return card;
      }

      // Try to find by title text
      const titleElement = card.querySelector(".card-title-text");
      if (titleElement?.textContent.trim() === cardId) {
        return card;
      }
    }

    return null;
  }

  checkIfCardInDoneColumn(card) {
    if (!card) return;

    // Check if the card is now in a done column
    if (this.isCardInDoneColumn(card)) {
      this.triggerFireworks(card);
    } else {
    }
  }

  isCardInDoneColumn(cardElement) {
    // Check if a card is currently in a done column
    let current = cardElement;
    while (current && current !== document.body) {
      if (this.isDoneColumn(current)) {
        return true;
      }
      current = current.parentElement;
    }

    return false;
  }

  isDoneColumn(element) {
    // More specific check - only check if this element IS a boardcolumn (not its ancestors)
    if (element.classList && element.classList.contains("boardcolumn")) {
      const captionElement = element.querySelector(".caption");
      if (captionElement) {
        const text = captionElement.textContent.toLowerCase();

        if (text.includes("klart")) {
          return true;
        }
      }
    }
    return false;
  }

  resetDragState() {
    this.draggedCard = null;
    this.draggedCardId = null;
    this.isDragging = false;
    this.mouseDownCard = null;
    this.dragStartTime = null;
    this.mouseDownPosition = null;
  }

  // Backup drag handlers for standard HTML5 drag (probably won't fire in Favro)
  handleDragStart(event) {
    const card = this.findFavroCard(event.target);
    if (card) {
      this.draggedCard = card;
      this.isDragging = true;
    }
  }

  handleDragEnd(event) {
    if (this.isDragging && this.draggedCard) {
      setTimeout(() => {
        this.checkIfCardInDoneColumn(this.draggedCard);
        this.resetDragState();
      }, 300);
    }
  }

  triggerFireworks(cardElement) {
    // Get the position of the card for fireworks origin
    const rect = cardElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Create and trigger fireworks animation
    this.createFireworks(centerX, centerY);
  }

  createFireworks(centerX, centerY) {
    // Create fireworks container
    const fireworksContainer = document.createElement("div");
    fireworksContainer.className = "favro-fireworks-container";
    fireworksContainer.style.cssText = `
      position: fixed;
      left: ${centerX}px;
      top: ${centerY}px;
      width: 800px;
      height: 800px;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 10000;
    `;

    // Create elements safely without innerHTML to prevent XSS
    const pyro = document.createElement("div");
    pyro.className = "pyro";

    const before = document.createElement("div");
    before.className = "before";

    const after = document.createElement("div");
    after.className = "after";

    pyro.appendChild(before);
    pyro.appendChild(after);
    fireworksContainer.appendChild(pyro);

    document.body.appendChild(fireworksContainer);

    // Remove the container after animation completes
    setTimeout(() => {
      if (fireworksContainer.parentNode) {
        fireworksContainer.parentNode.removeChild(fireworksContainer);
      }
    }, 3000);
  }
}

// Initialize the extension
new FavroFireworks();
