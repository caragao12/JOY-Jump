
/**
 * 广告管理器 (Ads Manager)
 * 
 * 这里是接入真实广告网络（如 Google AdSense, AdMob, 微信广告 API）的地方。
 * 目前使用模拟模式 (Mock Mode)，方便开发和测试。
 */

export interface AdConfig {
  testMode: boolean;
}

const config: AdConfig = {
  testMode: true, // 发布时改为 false
};

export const AdManager = {
  /**
   * 初始化广告 SDK
   */
  init: () => {
    console.log('AdManager: Initializing SDK...');
    // 在这里初始化你的广告 SDK，例如：
    // (window as any).adsbygoogle = (window as any).adsbygoogle || [];
  },

  /**
   * 展示激励视频广告 (Rewarded Video)
   * 通常用于：复活、获取双倍奖励
   * @returns Promise<boolean> - true 表示观看完成应发放奖励，false 表示失败或未看完
   */
  showRewardedVideo: (): Promise<boolean> => {
    return new Promise((resolve) => {
      console.log('AdManager: Requesting Rewarded Video...');

      if (config.testMode) {
        // 模拟广告播放过程
        const simulatedAdDuration = 2000; // 2秒用于测试，实际广告通常15-30秒
        
        // 这里可以弹出一个模拟的广告 UI
        const confirmed = window.confirm("【模拟广告】\n\n这是一条激励视频广告。\n观看完整视频可获得：\n\n✨ 免费复活机会 ✨\n\n(点击'确定'模拟看完，点击'取消'模拟关闭)");
        
        if (confirmed) {
          console.log('AdManager: Ad started...');
          setTimeout(() => {
            console.log('AdManager: Ad finished successfully.');
            resolve(true);
          }, 500);
        } else {
          console.log('AdManager: User closed the ad.');
          resolve(false);
        }
      } else {
        // --- 真实广告代码接入示例 (伪代码) ---
        // sdk.showRewardAd({
        //   onClose: (result) => resolve(result.isEnded),
        //   onError: () => resolve(false)
        // });
        console.warn('Production ad SDK not implemented yet.');
        resolve(true); // 暂时放行
      }
    });
  },

  /**
   * 获取 Banner 广告的 HTML 内容或配置
   * 在 React 组件中使用
   */
  getBannerSlotId: () => {
    return "ca-pub-xxxxxxxx/yyyyyyy"; // 替换为你的真实广告位 ID
  }
};
