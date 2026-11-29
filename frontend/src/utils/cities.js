/**
 * Indian Cities Coordinate Registry & Location Utilities
 */

export const INDIAN_CITIES = [
  { id: "delhi", labelEn: "Delhi NCR", labelHi: "दिल्ली NCR", lat: 28.6139, lon: 77.2090 },
  { id: "mumbai", labelEn: "Mumbai", labelHi: "मुंबई", lat: 19.0760, lon: 72.8777 },
  { id: "bengaluru", labelEn: "Bengaluru", labelHi: "बेंगलुरु", lat: 12.9716, lon: 77.5946 },
  { id: "kolkata", labelEn: "Kolkata", labelHi: "कोलकाता", lat: 22.5726, lon: 88.3639 },
  { id: "lucknow", labelEn: "Lucknow", labelHi: "लखनऊ", lat: 26.8467, lon: 80.9462 },
  { id: "patna", labelEn: "Patna", labelHi: "पटना", lat: 25.5941, lon: 85.1376 },
  { id: "kochi", labelEn: "Kochi", labelHi: "कोच्चि", lat: 9.9312, lon: 76.2673 },
  { id: "kanpur", labelEn: "Kanpur", labelHi: "कानपुर", lat: 26.4499, lon: 80.3319 },
  { id: "gurgaon", labelEn: "Gurgaon", labelHi: "गुरुग्राम", lat: 28.4595, lon: 77.0266 },
  { id: "jaipur", labelEn: "Jaipur", labelHi: "जयपुर", lat: 26.9124, lon: 75.7873 },
  { id: "hyderabad", labelEn: "Hyderabad", labelHi: "हैदराबाद", lat: 17.3850, lon: 78.4867 },
  { id: "pune", labelEn: "Pune", labelHi: "पुणे", lat: 18.5204, lon: 73.8567 },
  { id: "ahmedabad", labelEn: "Ahmedabad", labelHi: "अहमदाबाद", lat: 23.0225, lon: 72.5714 },
  { id: "chandigarh", labelEn: "Chandigarh", labelHi: "चंडीगढ़", lat: 30.7333, lon: 76.7794 },
  { id: "bhopal", labelEn: "Bhopal", labelHi: "भोपाल", lat: 23.2599, lon: 77.4126 }
];

export const TOP_6_CITIES = INDIAN_CITIES.slice(0, 6);
export const MORE_CITIES = INDIAN_CITIES.slice(6);

export function findCityInfo(query) {
  if (!query || typeof query !== 'string') return null;
  const q = query.trim().toLowerCase();
  const found = INDIAN_CITIES.find(c => 
    c.id === q || 
    c.labelEn.toLowerCase() === q || 
    c.labelEn.toLowerCase().includes(q) ||
    q.includes(c.id)
  );

  if (found) {
    return {
      ...found,
      name: found.labelEn
    };
  }

  // Safe fallback for custom searched locations
  return {
    id: 'custom',
    name: query.trim(),
    labelEn: query.trim(),
    labelHi: query.trim(),
    lat: 28.6139,
    lon: 77.2090
  };
}
