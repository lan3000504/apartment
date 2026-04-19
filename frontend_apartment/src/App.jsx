import { useEffect, useMemo, useState } from "react";

const navGroups = [
  {
    label: "Properties",
    links: ["For Rent", "For Sale", "Shortlet", "Land"],
  },
  {
    label: "Locations",
    links: ["Lekki", "Ikoyi", "Ikeja", "Abuja"],
  },
  {
    label: "Services",
    links: ["Agents", "Developers", "Market Trends", "Contact"],
  },
];

const searchModes = [
  { label: "Buy", value: "buy" },
  { label: "Rent", value: "rent" },
  { label: "Shortlet", value: "shortlet" },
  { label: "Land", value: "land" },
];

const propertyOptions = [
  { label: "Type", value: "" },
  { label: "Apartment", value: "apartment" },
  { label: "House", value: "house" },
  { label: "Villa", value: "villa" },
  { label: "Guesthouse", value: "guesthouse" },
  { label: "Hotel", value: "hotel" },
  { label: "Land", value: "land" },
];

const bedroomOptions = [
  { label: "Bedroom", value: "Any" },
  { label: "1 Bedroom", value: "1" },
  { label: "2 Bedrooms", value: "2" },
  { label: "3 Bedrooms", value: "3" },
  { label: "4 Bedrooms", value: "4" },
  { label: "5+ Bedrooms", value: "5+" },
];

const priceOptions = [
  { label: "Any", value: "Any" },
  { label: "500k", value: "500k" },
  { label: "1m", value: "1m" },
  { label: "5m", value: "5m" },
  { label: "10m", value: "10m" },
  { label: "25m", value: "25m" },
  { label: "50m+", value: "50m+" },
];

function unwrapResults(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  return Array.isArray(payload?.results) ? payload.results : [];
}

function normalizeImageUrl(imagePath) {
  if (!imagePath) {
    return "";
  }

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  return new URL(imagePath, window.location.origin).toString();
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value || 0));
}

async function apiGet(path) {
  const response = await fetch(path);
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.detail || "Request failed");
  }

  return payload;
}

function pickListings(listings, count) {
  return listings.slice(0, count);
}

function PropertyCard({ listing }) {
  const imageUrl = normalizeImageUrl(listing.images?.[0]?.image);
  const visualStyle = imageUrl
    ? {
        backgroundImage: `linear-gradient(180deg, rgba(11, 39, 44, 0.08), rgba(11, 39, 44, 0.18)), url("${imageUrl}")`,
      }
    : undefined;

  return (
    <article className="property-card">
      <div className="property-image" style={visualStyle}>
        <span className="property-tag">{listing.purpose || "property"}</span>
      </div>
      <div className="property-copy">
        <div className="property-topline">
          <span className="property-location">
            {listing.city}, {listing.country}
          </span>
          <span className="property-price">{formatCurrency(listing.price_per_night)}</span>
        </div>
        <h3>{listing.title || "Untitled listing"}</h3>
        <p className="property-meta">
          {listing.property_type || "property"} | {listing.bedrooms || 0} bedrooms |{" "}
          {listing.room_type || "room"}
        </p>
      </div>
    </article>
  );
}

function FeatureSection({ title, subtitle, listings }) {
  if (!listings.length) {
    return null;
  }

  return (
    <section className="feature-section">
      <div className="section-heading">
        <div>
          <p className="section-kicker">{subtitle}</p>
          <h2>{title}</h2>
        </div>
        <a href="/" className="section-link">
          View all
        </a>
      </div>
      <div className="property-grid">
        {listings.map((listing) => (
          <PropertyCard key={`${title}-${listing.id}`} listing={listing} />
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const heroBackgroundImage =
    "https://images.pexels.com/photos/7587834/pexels-photo-7587834.jpeg?auto=compress&cs=tinysrgb&w=1600";
  const [mode, setMode] = useState("rent");
  const [searchFilters, setSearchFilters] = useState({
    query: "",
    property_type: "",
    bedrooms: "Any",
    min_price: "Any",
    max_price: "Any",
  });
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [status, setStatus] = useState("Loading properties...");
  const [allListings, setAllListings] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  async function loadFeaturedListings() {
    try {
      const payload = await apiGet("/api/search/");
      setAllListings(unwrapResults(payload));
    } catch (error) {
      setAllListings([]);
    }
  }

  async function runSearch(filters = searchFilters, purpose = mode) {
    const params = new URLSearchParams();

    if (filters.query) {
      params.set("location", filters.query);
    }

    if (purpose) {
      params.set("purpose", purpose);
    }

    if (filters.property_type) {
      params.set("property_type", filters.property_type);
    }

    if (filters.bedrooms && filters.bedrooms !== "Any") {
      params.set("bedrooms", filters.bedrooms);
    }

    if (filters.min_price && filters.min_price !== "Any") {
      params.set("min_price", filters.min_price);
    }

    if (filters.max_price && filters.max_price !== "Any") {
      params.set("max_price", filters.max_price);
    }

    setStatus("Searching properties...");

    try {
      const payload = await apiGet(`/api/search/?${params.toString()}`);
      const items = unwrapResults(payload);
      setSearchResults(items);
      setStatus(
        items.length
          ? `${items.length} matching properties found`
          : "No properties matched your current search",
      );
    } catch (error) {
      setSearchResults([]);
      setStatus(`Could not search properties: ${error.message}`);
    }
  }

  useEffect(() => {
    loadFeaturedListings();
    runSearch(
      {
        query: "",
        property_type: "",
        bedrooms: "Any",
        min_price: "Any",
        max_price: "Any",
      },
      "rent",
    );
  }, []);

  useEffect(() => {
    if (searchFilters.query.trim().length < 2) {
      setSuggestions([]);
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        const payload = await apiGet(
          `/api/location-suggestions/?q=${encodeURIComponent(searchFilters.query)}`,
        );
        setSuggestions(unwrapResults(payload));
        setShowSuggestions(true);
      } catch (error) {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchFilters.query]);

  const matchingListings = useMemo(() => pickListings(searchResults, 4), [searchResults]);
  const rentListings = useMemo(
    () => pickListings(allListings.filter((item) => item.purpose === "rent"), 4),
    [allListings],
  );
  const buyListings = useMemo(
    () => pickListings(allListings.filter((item) => item.purpose === "buy"), 4),
    [allListings],
  );
  const shortletListings = useMemo(
    () => pickListings(allListings.filter((item) => item.purpose === "shortlet"), 4),
    [allListings],
  );

  return (
    <div className="page">
      <header className="top-nav-wrap">
        <div className="container top-nav">
          <a className="brand" href="/">
            <span className="brand-mark">S</span>
            <span className="brand-text">
              <strong>StayLuxe</strong>
              <small>Modern property search</small>
            </span>
          </a>

          <nav className="menu">
            {navGroups.map((group) => (
              <div className="menu-group" key={group.label}>
                <button className="menu-trigger" type="button">
                  {group.label}
                  <span className="menu-caret">+</span>
                </button>
                <div className="menu-dropdown">
                  {group.links.map((link) => (
                    <a href="/" key={link}>
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="nav-actions">
            <a href="/" className="ghost-link">
              Post Property
            </a>
            <button className="coral-button" type="button">
              Contact Agent
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div
            className="container hero-shell"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(10, 56, 61, 0.78), rgba(14, 76, 83, 0.72)), url("${heroBackgroundImage}")`,
            }}
          >
            <div className="search-card">
              <h1 className="search-title">Find your next stay</h1>

              <div className="mode-tabs">
                {searchModes.map((item) => (
                  <button
                    key={item.value}
                    className={`mode-tab ${mode === item.value ? "active" : ""}`}
                    onClick={() => setMode(item.value)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setShowSuggestions(false);
                  runSearch(searchFilters, mode);
                }}
              >
                <div className="hero-search-row">
                  <div className="big-search-box">
                    <span className="search-icon" aria-hidden="true">
                      &#128269;
                    </span>
                    <input
                      aria-label="Search location"
                      placeholder="Search properties"
                      value={searchFilters.query}
                      onChange={(event) =>
                        setSearchFilters((current) => ({
                          ...current,
                          query: event.target.value,
                        }))
                      }
                      onFocus={() => {
                        if (suggestions.length) {
                          setShowSuggestions(true);
                        }
                      }}
                    />
                    <button className="search-submit" type="submit">
                      Search
                    </button>
                  </div>

                  {showSuggestions && suggestions.length > 0 ? (
                    <div className="suggestions-panel">
                      {suggestions.map((item) => (
                        <button
                          className="suggestion-item"
                          key={`${item.source}-${item.label}`}
                          type="button"
                          onClick={() => {
                            setSearchFilters((current) => ({
                              ...current,
                              query: item.label,
                            }));
                            setShowSuggestions(false);
                            runSearch(
                              {
                                ...searchFilters,
                                query: item.search_value || item.label,
                              },
                              mode,
                            );
                          }}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="filters-row">
                  <select
                    value={searchFilters.property_type}
                    onChange={(event) =>
                      setSearchFilters((current) => ({
                        ...current,
                        property_type: event.target.value,
                      }))
                    }
                  >
                    {propertyOptions.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={searchFilters.bedrooms}
                    onChange={(event) =>
                      setSearchFilters((current) => ({
                        ...current,
                        bedrooms: event.target.value,
                      }))
                    }
                  >
                    {bedroomOptions.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={searchFilters.min_price}
                    onChange={(event) =>
                      setSearchFilters((current) => ({
                        ...current,
                        min_price: event.target.value,
                      }))
                    }
                  >
                    {priceOptions.map((option) => (
                      <option key={`min-${option.label}`} value={option.value}>
                        {option.label === "Any" ? "Min Price" : option.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={searchFilters.max_price}
                    onChange={(event) =>
                      setSearchFilters((current) => ({
                        ...current,
                        max_price: event.target.value,
                      }))
                    }
                  >
                    {priceOptions.map((option) => (
                      <option key={`max-${option.label}`} value={option.value}>
                        {option.label === "Any" ? "Max Price" : option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
          </div>
        </section>

        <div className="container content-stack">
          <FeatureSection
            title="Matching Properties"
            subtitle={status}
            listings={matchingListings}
          />

          <FeatureSection
            title="Featured Homes To Rent"
            subtitle="Popular rentals"
            listings={rentListings}
          />

          <FeatureSection
            title="Featured Homes To Buy"
            subtitle="Homes for sale"
            listings={buyListings}
          />

          <FeatureSection
            title="Featured Shortlet Spaces"
            subtitle="Flexible short stays"
            listings={shortletListings}
          />

          <section className="lower-banner">
            <div>
              <p className="section-kicker">Search connected</p>
              <h2>
                Location, purpose, type, bedrooms, min price and max price now filter against
                the Django API.
              </h2>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
