import { pool } from '@/config/database';

export default async function handler(req, res) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Missing property ID' });
  }
  
  try {
    // Query property basic information
    const query = `
      SELECT 
        ListingKey,
        Address,
        City,
        BedroomsTotal,
        BathroomsTotalInteger,
        PropertyType,
        PropertySubType,
        OriginalListPrice,
        TransactionType,
        MediaURL
      FROM listings_summary
      WHERE ListingKey = ?
    `;
    
    const [rows] = await pool.query(query, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Property information not found' });
    }
    
    const property = rows[0];
    
    // Build response data
    const propertyData = {
      id: property.ListingKey,
      title: property.Address || "Property",
      city: property.City || "Unknown",
      price: property.OriginalListPrice || "100000",
      forRent: property.TransactionType === "For Lease",
      propertyType: property.PropertyType || "Houses",
      propertySubType: property.PropertySubType || "",
      bedrooms: property.BedroomsTotal || 3,
      bathrooms: property.BathroomsTotalInteger || 2,
      thumbnail: property.MediaURL,
      transactionType: property.TransactionType
    };
    
    res.status(200).json(propertyData);
    
  } catch (error) {
    console.error('Error getting property data:', error);
    res.status(500).json({ error: 'Failed to retrieve property data', message: error.message });
  }
} 