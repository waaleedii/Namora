// Local airport directory for the mock provider, and the fallback when Duffel
// place search is unavailable. `city` is what the bot compares when it rejects
// the same city as both ends of a trip.

const AIRPORTS = [
  { code: 'LHE', name: 'Allama Iqbal International', city: 'Lahore', country: 'PK' },
  { code: 'KHI', name: 'Jinnah International', city: 'Karachi', country: 'PK' },
  { code: 'ISB', name: 'Islamabad International', city: 'Islamabad', country: 'PK' },
  { code: 'PEW', name: 'Bacha Khan International', city: 'Peshawar', country: 'PK' },
  { code: 'SKT', name: 'Sialkot International', city: 'Sialkot', country: 'PK' },
  { code: 'MUX', name: 'Multan International', city: 'Multan', country: 'PK' },

  { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'AE' },
  { code: 'DWC', name: 'Al Maktoum International', city: 'Dubai', country: 'AE' },
  { code: 'AUH', name: 'Zayed International', city: 'Abu Dhabi', country: 'AE' },
  { code: 'SHJ', name: 'Sharjah International', city: 'Sharjah', country: 'AE' },
  { code: 'DOH', name: 'Hamad International', city: 'Doha', country: 'QA' },
  { code: 'BAH', name: 'Bahrain International', city: 'Bahrain', country: 'BH' },
  { code: 'MCT', name: 'Muscat International', city: 'Muscat', country: 'OM' },
  { code: 'KWI', name: 'Kuwait International', city: 'Kuwait City', country: 'KW' },
  { code: 'RUH', name: 'King Khalid International', city: 'Riyadh', country: 'SA' },
  { code: 'JED', name: 'King Abdulaziz International', city: 'Jeddah', country: 'SA' },
  { code: 'MED', name: 'Prince Mohammad bin Abdulaziz', city: 'Medina', country: 'SA' },
  { code: 'DMM', name: 'King Fahd International', city: 'Dammam', country: 'SA' },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'TR' },
  { code: 'SAW', name: 'Sabiha Gokcen', city: 'Istanbul', country: 'TR' },
  { code: 'CAI', name: 'Cairo International', city: 'Cairo', country: 'EG' },

  { code: 'LHR', name: 'Heathrow', city: 'London', country: 'GB' },
  { code: 'LGW', name: 'Gatwick', city: 'London', country: 'GB' },
  { code: 'STN', name: 'Stansted', city: 'London', country: 'GB' },
  { code: 'LTN', name: 'Luton', city: 'London', country: 'GB' },
  { code: 'LCY', name: 'London City', city: 'London', country: 'GB' },
  { code: 'MAN', name: 'Manchester', city: 'Manchester', country: 'GB' },
  { code: 'BHX', name: 'Birmingham', city: 'Birmingham', country: 'GB' },
  { code: 'EDI', name: 'Edinburgh', city: 'Edinburgh', country: 'GB' },

  { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'FR' },
  { code: 'ORY', name: 'Orly', city: 'Paris', country: 'FR' },
  { code: 'AMS', name: 'Schiphol', city: 'Amsterdam', country: 'NL' },
  { code: 'FRA', name: 'Frankfurt', city: 'Frankfurt', country: 'DE' },
  { code: 'MUC', name: 'Munich', city: 'Munich', country: 'DE' },
  { code: 'MAD', name: 'Adolfo Suarez Madrid-Barajas', city: 'Madrid', country: 'ES' },
  { code: 'BCN', name: 'Barcelona-El Prat', city: 'Barcelona', country: 'ES' },
  { code: 'FCO', name: 'Fiumicino', city: 'Rome', country: 'IT' },
  { code: 'MXP', name: 'Malpensa', city: 'Milan', country: 'IT' },
  { code: 'ZRH', name: 'Zurich', city: 'Zurich', country: 'CH' },
  { code: 'VIE', name: 'Vienna', city: 'Vienna', country: 'AT' },

  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'US' },
  { code: 'EWR', name: 'Newark Liberty International', city: 'New York', country: 'US' },
  { code: 'LGA', name: 'LaGuardia', city: 'New York', country: 'US' },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'US' },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'US' },
  { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'US' },
  { code: 'YYZ', name: 'Toronto Pearson', city: 'Toronto', country: 'CA' },

  { code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi', country: 'IN' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj', city: 'Mumbai', country: 'IN' },
  { code: 'DAC', name: 'Hazrat Shahjalal International', city: 'Dhaka', country: 'BD' },
  { code: 'CMB', name: 'Bandaranaike International', city: 'Colombo', country: 'LK' },
  { code: 'KUL', name: 'Kuala Lumpur International', city: 'Kuala Lumpur', country: 'MY' },
  { code: 'SIN', name: 'Changi', city: 'Singapore', country: 'SG' },
  { code: 'BKK', name: 'Suvarnabhumi', city: 'Bangkok', country: 'TH' },
  { code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'HK' },
  { code: 'NRT', name: 'Narita', city: 'Tokyo', country: 'JP' },
  { code: 'HND', name: 'Haneda', city: 'Tokyo', country: 'JP' },
  { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney', country: 'AU' },
  { code: 'MEL', name: 'Melbourne', city: 'Melbourne', country: 'AU' },
  { code: 'JNB', name: 'O. R. Tambo International', city: 'Johannesburg', country: 'ZA' },
];

const byCode = new Map(AIRPORTS.map((airport) => [airport.code, airport]));

export function airportByCode(code) {
  return byCode.get(String(code || '').trim().toUpperCase()) ?? null;
}

/**
 * Match a city name or airport code typed in chat.
 * An exact IATA code wins. Otherwise every airport in that city is returned
 * so the bot can ask which one (London → LHR / LGW / STN / …).
 */
export function searchLocalAirports(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];

  const exact = airportByCode(q);
  if (exact) return [exact];

  const city = AIRPORTS.filter((airport) => airport.city.toLowerCase() === q);
  if (city.length) return city;

  if (q.length < 3) return [];
  return AIRPORTS.filter((airport) => {
    const cityName = airport.city.toLowerCase();
    const name = airport.name.toLowerCase();
    return cityName.includes(q) || name.includes(q) || q.includes(cityName);
  }).slice(0, 10);
}
