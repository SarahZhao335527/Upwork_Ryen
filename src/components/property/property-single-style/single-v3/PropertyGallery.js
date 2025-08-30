"use client";
import { Gallery, Item } from "react-photoswipe-gallery";
import "photoswipe/dist/photoswipe.css";
import { useTranslations, useLocale } from 'next-intl';
// 使用原生 img 标签以确保外部图片稳定显示
import Image from "next/image";
import { useState, useEffect } from "react";

const PropertyGallery = ({ id }) => {
  const t = useTranslations('common');
  const locale = useLocale();
  const [property, setProperty] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiResponse, setApiResponse] = useState(null); // 存储原始API响应

  // 获取房产数据和图片
  useEffect(() => {
    const fetchPropertyData = async () => {
      try {
        setLoading(true);
        console.log(`正在获取房产ID: ${id} 的数据`);
        
        // 获取房产基本信息
        const propertyResponse = await fetch(`/api/property/${id}`);
        if (!propertyResponse.ok) {
          throw new Error(`获取房产数据失败: ${propertyResponse.status}`);
        }
        const propertyData = await propertyResponse.json();
        console.log('房产基本信息:', propertyData);
        
        // 获取房产图片
        const mediaResponse = await fetch(`/api/property-media/${id}`);
        if (!mediaResponse.ok) {
          throw new Error(`获取房产图片失败: ${mediaResponse.status}`);
        }
        const mediaData = await mediaResponse.json();
        
        // 保存原始API响应用于调试
        setApiResponse(mediaData);
        
        // 确保媒体数据是数组并且有效
        let mediaArray = [];
        if (mediaData && mediaData.media && Array.isArray(mediaData.media)) {
          // 过滤掉无效的URL
          mediaArray = mediaData.media
            .filter(item => {
              const isValid = item && item.MediaURL && typeof item.MediaURL === 'string' && item.MediaURL.trim() !== '';
              if (!isValid) console.log(`过滤掉无效项: `, item);
              return isValid;
            })
            // 确保每个URL都是唯一的，避免重复图片
            .filter((item, index, self) => {
              const firstIndex = self.findIndex(t => t.MediaURL === item.MediaURL);
              const isDuplicate = firstIndex !== index;
              if (isDuplicate) console.log(`过滤掉重复URL: ${item.MediaURL}`);
              return firstIndex === index;
            })
            // 按MediaOrder排序
            .sort((a, b) => (a.MediaOrder || 0) - (b.MediaOrder || 0));
        }
        
        setProperty(propertyData);
        setImages(mediaArray);
        setLoading(false);
      } catch (err) {
        console.error('加载房产数据错误:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    if (id) {
      fetchPropertyData();
    }
  }, [id]);

  // 打开全屏图片浏览器
  const openFullGallery = () => {
    // 找到第一个图片元素并触发点击
    const firstImageElement = document.querySelector('.popup-img img');
    if (firstImageElement) {
      firstImageElement.click();
    }
  };

  // 在UI中添加调试信息
  const renderDebugInfo = () => {
    if (!apiResponse) return null;
    
    return (
      <div className="mt-4 p-3 border rounded bg-light" style={{fontSize: '12px'}}>
        <h6>API响应调试信息</h6>
        <p>API返回媒体数量: {apiResponse.media?.length || 0}</p>
        <p>处理后图片数量: {images.length}</p>
        <details>
          <summary>查看原始响应</summary>
          <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
        </details>
      </div>
    );
  };

  // 加载中状态
  if (loading) {
    return (
      <div className="row">
        <div className="col-12 text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">{t('Loading')}</span>
          </div>
          <p className="mt-2">{t('Loading property images')}</p>
        </div>
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className="row">
        <div className="col-12 text-center py-5">
          <div className="alert alert-danger">
            {t('Loading failed')}: {error}
          </div>
        </div>
      </div>
    );
  }

  // 如果没有图片，显示默认图片
  if (!property || images.length === 0) {
    return (
      <div className="row">
        <div className="col-12">
          <div className="sp-img-content">
            <Image
  src="/images/property/ls1.jpg"
  alt={t('Default Image')}
  width={610}
  height={507}
  style={{ objectFit: 'cover' }}
  className="w-100 h-100 cover"
/>

            <div className="text-center mt-3">
              <p className="text-muted">{t('No image available for this property')}</p>
              {property && (
                <p>{t('Property ID')}: {property.id}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 获取主图URL（第一张图片或缩略图）
  const mainImage = images[0]?.MediaURL || property.thumbnail || "/images/property/ls1.jpg";

  return (
    <>
      <Gallery>
        <div className="row gx-2 property-gallery">
          {/* 左侧主图 */}
          <div className="col-sm-6" style={{position:'relative'}}>
            <div className="sp-img-content mb15-lg gallery-item">
              <div className="popup-img preview-img-1 sp-v3 sp-img">
                <Item 
                  original={mainImage} 
                  thumbnail={mainImage}
                  width={800}
                  height={600}
                >
                  {({ ref, open }) => (
                    <img
                      src={mainImage}
                      ref={ref}
                      onClick={open}
                      alt="主图"
                      role="button"
                      className="w-100 h-100 cover"
                      style={{ objectFit: 'cover', width: '610px', height: '407px' }}
                      onError={(e) => {
                        console.error('主图加载失败:', e.target.src);
                        e.target.src = "/images/property/ls1.jpg";
                      }}
                    />
                  )}
                </Item>
              </div>
            </div>
            <div style={{position: 'absolute',top:'360px',left:'20px',background:'#ebf6f7',color:'#59a5b5',width:'100px',textAlign:'center',borderRadius:'5px',fontWeight:'600'}}>
              {property.transactionType}
            </div>
          </div>

          {/* 右侧缩略图区域 */}
          <div className="col-sm-6">
            <div className="row g-2" style={{ height: '100%', display: 'flex', position: 'relative' }}>
                {/* 只显示第2-5张图片作为缩略图 */}
                {images.length > 1 ? (
                  images.slice(1, 5).map((image, index) => (
                    <div className="col-6" key={`thumb-${index}`}>
                      <div className="sp-img-content at-sp-v3 gallery-item">
                        <div className="popup-img preview-img-4 sp-img" style={{width:'298px', height:'198px'}}>
                          <Item
                            original={image.MediaURL}
                            thumbnail={image.MediaURL}
                            width={800}
                            height={600}
                          >
                            {({ ref, open }) => (
                              <img
                                ref={ref}
                                onClick={open}
                                role="button"
                                src={image.MediaURL}
                                alt={`图片 ${index + 2}`}
                                className="w-100 h-100"
                                style={{objectFit: 'cover', borderRadius: '5px', width: '270px', height: '200px'}}
                                onError={(e) => {
                                  console.error(`缩略图${index + 2}加载失败:`, e.target.src);
                                  e.target.src = "/images/property/ls1.jpg";
                                }}
                              />
                            )}
                          </Item>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  // 如果只有一张图片，显示占位符
                  <div className="col-12 text-center">
                    <p className="text-muted">没有更多图片</p>
                  </div>
                )}
              
              
              {/* 查看全部图片按钮 - 放在底部 */}
              {images.length > 5 && (
                <button className="btn btn-sm btn-link" onClick={openFullGallery} 
                  style={{position:'absolute',left:'435px',top:'360px',width:'160px',background:'#51a1b1',color:'white'}}>
                      {locale === 'en' ? `See All ${images.length} Photos` : `${t('See all')} ${images.length} ${t('photos')}`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 隐藏的图库项目，用于全屏浏览 */}
        <div style={{ display: 'none' }}>
          {images.slice(5).map((image, index) => (
            <Item
              key={`gallery-${index}`}
              original={image.MediaURL}
              thumbnail={image.MediaURL}
              width={800}
              height={600}
            >
              {({ ref }) => (
                <img ref={ref} src={image.MediaURL} alt={`隐藏图片 ${index + 6}`} />
              )}
            </Item>
          ))}
        </div>
      </Gallery>
    </>
  );
};

export default PropertyGallery;
