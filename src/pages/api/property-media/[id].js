import { pool } from '@/config/database';

export default async function handler(req, res) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Missing property ID' });
  }
  
  console.log(`API: Getting property ID ${id} image data, Medium size only`);
  
  try {
    // Query property images, only get images with ImageSizeDescription as Medium
    const query = `
      SELECT 
        ResourceRecordKey,
        MediaURL,
        MediaOrder,
        MediaCategory,
        ImageSizeDescription
      FROM PropertyMedia
      WHERE ResourceRecordKey = ? 
      AND (ImageSizeDescription = 'Medium' OR ImageSizeDescription LIKE '%Medium%')
      ORDER BY MediaOrder ASC
    `;
    
    console.log(`Executing SQL query: ${query.replace(/\s+/g, ' ')}`);
    
    const [rows] = await pool.query(query, [id]);
    console.log(`Query result: Found ${rows.length} records of Medium size`);
    
    // If no Medium-sized images found, try to get all images and filter in code
    if (rows.length === 0) {
      console.log('No Medium-sized images found, trying to get all images and filter...');
      
      const allImagesQuery = `
        SELECT 
          ResourceRecordKey,
          MediaURL,
          MediaOrder,
          MediaCategory,
          ImageSizeDescription
        FROM PropertyMedia
        WHERE ResourceRecordKey = ?
        ORDER BY MediaOrder ASC
      `;
      
      const [allRows] = await pool.query(allImagesQuery, [id]);
      console.log(`Queried ${allRows.length} total records`);
      
      // Try to filter Medium-sized images in code
      const mediumImages = allRows.filter(row => {
        const sizeDesc = (row.ImageSizeDescription || '').toLowerCase();
        return sizeDesc.includes('medium');
      });
      
      console.log(`After code filtering, found ${mediumImages.length} Medium-sized records`);
      
      // If there are Medium-sized images after filtering, return these images
      if (mediumImages.length > 0) {
        const mediaData = {
          id: id,
          media: mediumImages.map(row => ({
            ListingKey: row.ResourceRecordKey,
            MediaURL: row.MediaURL,
            MediaOrder: row.MediaOrder,
            MediaCategory: row.MediaCategory,
            ImageSizeDescription: row.ImageSizeDescription
          }))
        };
        
        return res.status(200).json(mediaData);
      }
      
      // If no Medium-sized images found, try to find other possible table names or field names
      if (allRows.length === 0) {
        console.log('No images found, trying to query other possible tables or fields...');
        
        // Try to query table structure to understand correct field names
        try {
          const [columns] = await pool.query(`SHOW COLUMNS FROM PropertyMedia`);
          console.log('PropertyMedia table fields:', columns.map(c => c.Field));
          
          // Check if ImageSizeDescription field exists
          const hasImageSizeDescription = columns.some(c => c.Field === 'ImageSizeDescription');
          console.log(`The table ${hasImageSizeDescription ? 'has' : 'does not have'} ImageSizeDescription field`);
          
          // Try to query again with correct field names
          const keyFieldNames = columns
            .filter(c => c.Field.toLowerCase().includes('key') || c.Field.toLowerCase().includes('id'))
            .map(c => c.Field);
          
          console.log('Possible key fields:', keyFieldNames);
          
          if (keyFieldNames.length > 0) {
            // Build dynamic query
            const whereClause = keyFieldNames.map(field => `${field} = ?`).join(' OR ');
            const dynamicQuery = `
              SELECT * FROM PropertyMedia
              WHERE ${whereClause}
              ORDER BY MediaOrder ASC
              LIMIT 50
            `;
            
            console.log(`Trying dynamic query: ${dynamicQuery.replace(/\s+/g, ' ')}`);
            
            const params = Array(keyFieldNames.length).fill(id);
            const [dynamicRows] = await pool.query(dynamicQuery, params);
            
            console.log(`Dynamic query result: Found ${dynamicRows.length} records`);
            
            if (dynamicRows.length > 0) {
              // Output all fields of the first record for debugging
              console.log('All fields of the first record:', Object.keys(dynamicRows[0]));
              
              // Try to filter Medium-sized images in code
              const filteredMediumImages = dynamicRows.filter(row => {
                const sizeDesc = ((row.ImageSizeDescription || '') + '').toLowerCase();
                return sizeDesc.includes('medium');
              });
              
              console.log(`After dynamic query filtering, got ${filteredMediumImages.length} Medium-sized records`);
              
              // If there are Medium-sized images, return these images
              if (filteredMediumImages.length > 0) {
                const mediaData = {
                  id: id,
                  media: filteredMediumImages.map(row => {
                    // Find the actual key field name
                    const actualKeyField = keyFieldNames.find(field => row[field] === id) || keyFieldNames[0];
                    
                    return {
                      ListingKey: row[actualKeyField],
                      MediaURL: row.MediaURL,
                      MediaOrder: row.MediaOrder || 0,
                      MediaCategory: row.MediaCategory || 'Photo',
                      ImageSizeDescription: row.ImageSizeDescription || null
                    };
                  })
                };
                
                return res.status(200).json(mediaData);
              }
              
              // If no Medium-sized images found, return all images
              console.log('No Medium-sized images found, returning all images');
              
              const mediaData = {
                id: id,
                media: dynamicRows.map(row => {
                  // Find the actual key field name
                  const actualKeyField = keyFieldNames.find(field => row[field] === id) || keyFieldNames[0];
                  
                  return {
                    ListingKey: row[actualKeyField],
                    MediaURL: row.MediaURL,
                    MediaOrder: row.MediaOrder || 0,
                    MediaCategory: row.MediaCategory || 'Photo',
                    ImageSizeDescription: row.ImageSizeDescription || null
                  };
                })
              };
              
              return res.status(200).json(mediaData);
            }
          }
          
          // If still not found, try to query other tables
          const [tables] = await pool.query(`SHOW TABLES LIKE '%media%'`);
          console.log('Possible media-related tables:', tables.map(t => Object.values(t)[0]));
          
          // If possible tables found, try to query from these tables
          for (const tableObj of tables) {
            const tableName = Object.values(tableObj)[0];
            if (tableName === 'PropertyMedia') continue; // Skip already queried table
            
            console.log(`Trying to query from table ${tableName}...`);
            
            try {
              // First get table structure
              const [tableColumns] = await pool.query(`SHOW COLUMNS FROM ${tableName}`);
              const tableKeyFields = tableColumns
                .filter(c => c.Field.toLowerCase().includes('key') || c.Field.toLowerCase().includes('id'))
                .map(c => c.Field);
              
              // Check if there are size description related fields
              const sizeDescriptionField = tableColumns.find(c => 
                c.Field.toLowerCase().includes('size') || 
                c.Field.toLowerCase().includes('dimension') ||
                c.Field.toLowerCase().includes('resolution')
              )?.Field;
              
              if (tableKeyFields.length === 0) continue;
              
              // Build query
              const tableWhereClause = tableKeyFields.map(field => `${field} = ?`).join(' OR ');
              const tableQuery = `
                SELECT * FROM ${tableName}
                WHERE ${tableWhereClause}
                LIMIT 10
              `;
              
              const tableParams = Array(tableKeyFields.length).fill(id);
              const [tableRows] = await pool.query(tableQuery, tableParams);
              
              if (tableRows.length > 0) {
                console.log(`Found ${tableRows.length} records in table ${tableName}`);
                
                // Find possible URL fields
                const urlFields = Object.keys(tableRows[0]).filter(field => 
                  field.toLowerCase().includes('url') || 
                  field.toLowerCase().includes('image') || 
                  field.toLowerCase().includes('photo')
                );
                
                if (urlFields.length > 0) {
                  console.log(`Possible URL fields: ${urlFields.join(', ')}`);
                  
                  // Build response
                  const mediaData = {
                    id: id,
                    media: tableRows.map((row, index) => {
                      // Use the first URL field found
                      const mediaUrl = urlFields.map(field => row[field]).find(url => url) || '';
                      
                      return {
                        ListingKey: id,
                        MediaURL: mediaUrl,
                        MediaOrder: index + 1,
                        MediaCategory: 'Photo',
                        ImageSizeDescription: sizeDescriptionField ? row[sizeDescriptionField] : null
                      };
                    }).filter(item => item.MediaURL) // Only keep items with URL
                  };
                  
                  if (mediaData.media.length > 0) {
                    return res.status(200).json(mediaData);
                  }
                }
              }
            } catch (tableError) {
              console.error(`Error querying table ${tableName}:`, tableError);
            }
          }
        } catch (schemaError) {
          console.error('Failed to query database structure:', schemaError);
        }
      } else {
        // If no Medium-sized images but other sized images exist, return all images
        console.log('No Medium-sized images found, returning all images');
        
        const mediaData = {
          id: id,
          media: allRows.map(row => ({
            ListingKey: row.ResourceRecordKey,
            MediaURL: row.MediaURL,
            MediaOrder: row.MediaOrder,
            MediaCategory: row.MediaCategory,
            ImageSizeDescription: row.ImageSizeDescription
          }))
        };
        
        return res.status(200).json(mediaData);
      }
    }
    
    // Build response data - only includes Medium-sized images
    const mediaData = {
      id: id,
      media: rows.map(row => ({
        ListingKey: row.ResourceRecordKey,
        MediaURL: row.MediaURL,
        MediaOrder: row.MediaOrder,
        MediaCategory: row.MediaCategory,
        ImageSizeDescription: row.ImageSizeDescription
      }))
    };
    
    res.status(200).json(mediaData);
    
  } catch (error) {
    console.error('Error getting property images:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve property images', 
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
} 