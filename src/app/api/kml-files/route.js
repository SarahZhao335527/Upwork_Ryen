import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const kmlDir = path.join(process.cwd(), 'public', 'kml');
    
    // 检查目录是否存在
    if (!fs.existsSync(kmlDir)) {
      return NextResponse.json({ 
        error: 'KML directory not found',
        files: [] 
      }, { status: 404 });
    }
    
    // 读取目录中的所有文件
    const files = fs.readdirSync(kmlDir)
      .filter(file => file.endsWith('.kml'));
    
    return NextResponse.json({ files });
  } catch (error) {
    console.error('Error reading KML files:', error);
    return NextResponse.json({ 
      error: 'Failed to read KML files',
      files: [] 
    }, { status: 500 });
  }
} 