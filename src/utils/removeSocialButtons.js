// 动态移除Facebook和LinkedIn登录按钮的工具函数

export function removeSocialButtons() {
  // 方法1: 通过data-testid属性查找
  const facebookButton = document.querySelector('[data-testid="social-buttons-block-button-facebook"]');
  const linkedinButton = document.querySelector('[data-testid="social-buttons-block-button-linkedin"]');
  
  // 方法2: 通过文本内容查找
  const allButtons = document.querySelectorAll('button');
  const facebookButtonByText = Array.from(allButtons).find(button => 
    button.textContent?.includes('Facebook') || 
    button.textContent?.includes('facebook') ||
    button.innerHTML?.includes('Facebook')
  );
  const linkedinButtonByText = Array.from(allButtons).find(button => 
    button.textContent?.includes('LinkedIn') || 
    button.textContent?.includes('linkedin') ||
    button.innerHTML?.includes('LinkedIn')
  );
  
  // 方法3: 通过class名称查找
  const facebookButtonByClass = document.querySelector('.cl-socialButtonsBlockButtonFacebook');
  const linkedinButtonByClass = document.querySelector('.cl-socialButtonsBlockButtonLinkedIn');
  
  // 方法4: 通过更广泛的class查找
  const facebookElements = document.querySelectorAll('[class*="facebook"], [class*="Facebook"]');
  const linkedinElements = document.querySelectorAll('[class*="linkedin"], [class*="LinkedIn"]');
  
  // 移除找到的按钮
  const elementsToRemove = [
    facebookButton, 
    linkedinButton, 
    facebookButtonByText, 
    linkedinButtonByText, 
    facebookButtonByClass, 
    linkedinButtonByClass,
    ...facebookElements,
    ...linkedinElements
  ];
  
  elementsToRemove.forEach(element => {
    if (element) {
      element.style.display = 'none';
      element.style.visibility = 'hidden';
      element.style.opacity = '0';
      element.style.height = '0';
      element.style.width = '0';
      element.style.margin = '0';
      element.style.padding = '0';
      element.style.overflow = 'hidden';
      element.remove();
    }
  });
  
  // 方法5: 移除包含Facebook/LinkedIn的父容器
  const socialContainers = document.querySelectorAll('[class*="social"], [class*="Social"]');
  socialContainers.forEach(container => {
    const hasFacebook = container.textContent?.includes('Facebook') || container.innerHTML?.includes('Facebook');
    const hasLinkedIn = container.textContent?.includes('LinkedIn') || container.innerHTML?.includes('LinkedIn');
    
    if (hasFacebook || hasLinkedIn) {
      container.style.display = 'none';
      container.style.visibility = 'hidden';
    }
  });
}

// 设置持续监听
export function setupSocialButtonRemoval() {
  // 立即执行一次
  removeSocialButtons();
  
  // 设置定时器，持续检查
  const interval = setInterval(removeSocialButtons, 500);
  
  // 监听DOM变化
  const observer = new MutationObserver(() => {
    removeSocialButtons();
  });
  
  // 开始观察
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style']
  });
  
  return () => {
    clearInterval(interval);
    observer.disconnect();
  };
}

// 自动执行（如果直接引入此文件）
if (typeof window !== 'undefined') {
  setupSocialButtonRemoval();
} 