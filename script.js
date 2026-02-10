const regionSelect = document.getElementById('region');
const provinceSelect = document.getElementById('province');
const citySelect = document.getElementById('city');
const barangaySelect = document.getElementById('barangay');

const baseURL = 'https://psgc.gitlab.io/api';

// ✅ PSGC official code for NCR
const NCR_CODE = '130000000';

async function fetchData(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Network response was not ok');
  return await response.json();
}

/* =======================
   REGIONS (NCR FIRST)
======================= */
async function loadRegions() {
  const regions = await fetchData(`${baseURL}/regions/`);

  // Sort all regions alphabetically first
  regions.sort((a, b) => a.name.localeCompare(b.name));

  // Move NCR to top using PSGC code (most reliable)
  const ncrIndex = regions.findIndex((region) => region.code === NCR_CODE);
  if (ncrIndex !== -1) {
    const [ncr] = regions.splice(ncrIndex, 1);
    regions.unshift(ncr);
  }

  // Reset dropdown (keep placeholder)
  regionSelect.innerHTML = '<option value="">-- Select Region --</option>';

  // Append regions (NCR will be first after placeholder)
  regions.forEach((region) => {
    const option = document.createElement('option');
    option.value = region.code;
    option.textContent = region.name; // NCR will display as "NCR"
    regionSelect.appendChild(option);
  });
}

/* =======================
   RESET
======================= */
function resetDropdowns() {
  provinceSelect.innerHTML = '<option value="">-- Select Province --</option>';
  citySelect.innerHTML =
    '<option value="">-- Select City/Municipality --</option>';
  barangaySelect.innerHTML = '<option value="">-- Select Barangay --</option>';
  provinceSelect.disabled = false;
}

/* =======================
   PROVINCES (NCR SAFE)
======================= */
async function loadProvinces(regionCode) {
  resetDropdowns();

  const provinces = await fetchData(
    `${baseURL}/regions/${regionCode}/provinces/`,
  );

  // ✅ NCR has NO provinces -> load cities directly from region
  if (!provinces || provinces.length === 0) {
    provinceSelect.disabled = true;
    provinceSelect.innerHTML = '<option>(NCR has no provinces)</option>';
    await loadCitiesByRegion(regionCode);
    return;
  }

  provinces
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((province) => {
      const option = document.createElement('option');
      option.value = province.code;
      option.textContent = province.name;
      provinceSelect.appendChild(option);
    });
}

/* =======================
   CITIES (by province)
======================= */
async function loadCities(provinceCode) {
  citySelect.innerHTML =
    '<option value="">-- Select City/Municipality --</option>';
  barangaySelect.innerHTML = '<option value="">-- Select Barangay --</option>';

  const cities = await fetchData(
    `${baseURL}/provinces/${provinceCode}/cities-municipalities/`,
  );

  cities
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((city) => {
      const option = document.createElement('option');
      option.value = city.code;
      option.textContent = city.name;
      citySelect.appendChild(option);
    });
}

/* =======================
   CITIES (by region - NCR)
======================= */
async function loadCitiesByRegion(regionCode) {
  citySelect.innerHTML =
    '<option value="">-- Select City/Municipality --</option>';
  barangaySelect.innerHTML = '<option value="">-- Select Barangay --</option>';

  const cities = await fetchData(
    `${baseURL}/regions/${regionCode}/cities-municipalities/`,
  );

  cities
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((city) => {
      const option = document.createElement('option');
      option.value = city.code;
      option.textContent = city.name;
      citySelect.appendChild(option);
    });
}

/* =======================
   BARANGAYS
======================= */
async function loadBarangays(cityCode) {
  barangaySelect.innerHTML = '<option value="">-- Select Barangay --</option>';

  const barangays = await fetchData(
    `${baseURL}/cities-municipalities/${cityCode}/barangays/`,
  );

  barangays
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((brgy) => {
      const option = document.createElement('option');
      option.value = brgy.code;
      option.textContent = brgy.name;
      barangaySelect.appendChild(option);
    });
}

/* =======================
   EVENTS
======================= */
regionSelect.addEventListener('change', () => {
  const selectedRegion = regionSelect.value;
  if (selectedRegion) {
    loadProvinces(selectedRegion);
  } else {
    resetDropdowns();
  }
});

provinceSelect.addEventListener('change', () => {
  const selectedProvince = provinceSelect.value;
  if (selectedProvince) {
    loadCities(selectedProvince);
  }
});

citySelect.addEventListener('change', () => {
  const selectedCity = citySelect.value;
  if (selectedCity) {
    loadBarangays(selectedCity);
  }
});

/* =======================
   INIT
======================= */
loadRegions();
