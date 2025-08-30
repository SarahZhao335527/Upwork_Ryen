'use client'

import {useLocale} from 'next-intl'
import {useRouter} from 'next/navigation'

const LangSwitch = () => {
  const locale = useLocale()
  const router = useRouter()
  
  const changeLang = () => {
    const newLocale = locale === "zh" ? "en" : "zh"
    
    // 客户端安全的 cookie 设置
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`
    
    // 刷新页面以应用新语言
    router.refresh()
  }

  return (
    <div className="lang-switch-container" onClick={changeLang}>
      <div className="lang-switch-wrapper">
        <span className={`lang-option ${locale === "zh" ? "active" : ""}`}>
          中文
        </span>
        <span className="lang-divider">|</span>
        <span className={`lang-option ${locale === "en" ? "active" : ""}`}>
          EN
        </span>
      </div>
    </div>
  )
}

export default LangSwitch