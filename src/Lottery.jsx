import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Lottery.css'

function Lottery({ onBack }) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [currentStep, setCurrentStep] = useState(0) // 0: 未开始, 1: 闪烁阶段, 2: 最终选中
  const [revealedCards, setRevealedCards] = useState([]) // 已翻开的卡牌索引
  const [lotteryCount, setLotteryCount] = useState(0) // 抽奖次数计数器
  const [showProgressController, setShowProgressController] = useState(false) // 是否显示进度控制器
  const [currentProgress, setCurrentProgress] = useState(0) // 当前进度（0-8）
  const [showFireworks, setShowFireworks] = useState(false) // 是否显示烟花
  const [isMusicPlaying, setIsMusicPlaying] = useState(true) // 是否播放音乐
  const [musicVolume, setMusicVolume] = useState(0.3) // 音乐音量
  const audioContextRef = useRef(null) // 音频上下文引用

  // 初始化音频上下文
  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    } catch (error) {
      console.warn('Web Audio API not supported:', error)
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  // 播放音效的辅助函数
  const playTone = (frequency, duration, type = 'sine', volume = 0.3) => {
    if (!audioContextRef.current) return

    try {
      const oscillator = audioContextRef.current.createOscillator()
      const gainNode = audioContextRef.current.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContextRef.current.destination)

      oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime)
      oscillator.type = type

      gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime)
      gainNode.gain.linearRampToValueAtTime(volume, audioContextRef.current.currentTime + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + duration)

      oscillator.start(audioContextRef.current.currentTime)
      oscillator.stop(audioContextRef.current.currentTime + duration)
    } catch (error) {
      console.warn('Failed to play tone:', error)
    }
  }

  // 播放庆祝音效
  const playCelebrationSound = () => {
    if (!isMusicPlaying) return

    // 播放欢快的音阶
    const notes = [523, 659, 784, 1047] // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      setTimeout(() => playTone(freq, 0.3, 'sine', musicVolume), index * 150)
    })
  }

  // 播放抽奖音效
  const playLotterySound = () => {
    if (!isMusicPlaying) return

    // 播放快速的上升音效
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const freq = 400 + i * 50
        playTone(freq, 0.1, 'square', musicVolume * 0.5)
      }, i * 100)
    }
  }

  // 切换音乐播放状态
  const toggleMusic = () => {
    setIsMusicPlaying(!isMusicPlaying)
  }

  // 更新音乐按钮的类名
  const getMusicButtonClass = () => {
    return `music-toggle-button ${isMusicPlaying ? 'active' : ''}`
  }

  const gifts = [
    { id: 1, name: '💌', color: '#ff1493' },
    { id: 2, name: '🎂', color: '#ffa500' },  
    { id: 3, name: '📓', color: '#8b4513' }, 
    { id: 4, name: '🌹', color: '#ff69b4' }, 
    { id: 5, name: '🔞', color: '#9370db' },
    { id: 6, name: '🎧', color: '#32cd32' },
    { id: 7, name: '🎫', color: '#ffd700' }, 
    { id: 8, name: '🧧', color: '#dc143c' }, 
  ]

  // 抽奖顺序：按id顺序 3,8,4,1,5,7,6,2 (对应的索引：2, 7, 3, 0, 4, 6, 5, 1)
  const lotteryOrder = [2, 7, 3, 0, 4, 6, 5, 1]

  // 礼物祝福语
  const giftMessages = {
    1: "💌 永远温暖而真挚",
    2: "🎂 愿你的人生甜甜蜜蜜",
    3: "📓 2026, 成为一个J人",
    4: "🌹 绽放你的美丽与优雅",
    5: "🔞 新的战斗武器",
    6: "🎧 愿你能聆听生活中的每一个美好旋律，感受每一次心跳的节奏。",
    7: "🎫 抽奖的快乐",
    8: "🧧 满满的祝福和好运"
  }



  // 领取礼物
  const claimGift = () => {
    if (selectedIndex === null) return

    setRevealedCards(prev => [...prev, selectedIndex])
    setShowResult(false)
    setSelectedIndex(null)
    setCurrentStep(0)

    // 触发烟花庆祝效果
    setShowFireworks(true)
    setTimeout(() => setShowFireworks(false), 3000) // 3秒后隐藏烟花

    // 播放庆祝音效
    playCelebrationSound()
  }

  // 抽奖逻辑
  const startLottery = () => {
    if (isSpinning) return

    // 检查是否还有未翻开的卡牌
    const unrevealedCards = gifts.map((_, index) => index).filter(index => !revealedCards.includes(index))
    if (unrevealedCards.length === 0) return // 所有卡牌都已翻开

    setIsSpinning(true)
    setSelectedIndex(null)
    setCurrentStep(1) // 开始闪烁阶段

    // 播放抽奖音效
    playLotterySound()

    // 第一阶段：快速闪烁剩余的未翻开格子 (2秒)
    let flashCount = 0
    const flashInterval = setInterval(() => {
      const randomUnrevealedIndex = unrevealedCards[flashCount % unrevealedCards.length]
      setSelectedIndex(randomUnrevealedIndex)
      flashCount++

      if (flashCount >= 16) { // 闪烁8次
        clearInterval(flashInterval)
        setCurrentStep(2) // 进入最终选择阶段

        // 使用伪随机顺序选择礼物
        let finalIndex = lotteryOrder[lotteryCount % lotteryOrder.length]

        // 确保选择的礼物还没有被翻开
        if (revealedCards.includes(finalIndex)) {
          // 如果已经翻开，随机选择一个可用的礼物
          finalIndex = unrevealedCards[Math.floor(Math.random() * unrevealedCards.length)]
        }

        setLotteryCount(prev => prev + 1) // 增加抽奖计数

        setSelectedIndex(finalIndex)

        // 短暂延迟后显示结果
        setTimeout(() => {
          setIsSpinning(false)
          setShowResult(true)
        }, 500)
      }
    }, 125) // 每125ms闪烁一次
  }





  // 进度控制函数
  const setProgress = (progress) => {
    const newProgress = Math.max(0, Math.min(8, progress))
    setCurrentProgress(newProgress)

    // 根据进度重置状态
    if (newProgress === 0) {
      // 重置到初始状态
      setLotteryCount(0)
      setRevealedCards([])
      setSelectedIndex(null)
      setShowResult(false)
      setShowFireworks(false)
      setIsMusicPlaying(true)
      setCurrentStep(0)
    } else {
      // 设置到指定进度
      const revealedIndices = []
      for (let i = 0; i < newProgress; i++) {
        revealedIndices.push(lotteryOrder[i % lotteryOrder.length])
      }
      setLotteryCount(newProgress)
      setRevealedCards(revealedIndices)
      setSelectedIndex(null)
      setShowResult(false)
      setShowFireworks(false)
      setIsMusicPlaying(true)
      setCurrentStep(0)
    }
  }

  const increaseProgress = () => {
    setProgress(currentProgress + 1)
  }

  const decreaseProgress = () => {
    setProgress(currentProgress - 1)
  }

  return (
    <motion.div
      className="lottery-container"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.5 }}
    >
      <div className="lottery-header">
        <motion.button
          className="back-button"
          onClick={onBack}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          ← 返回
        </motion.button>
        <h1 className="lottery-title">🎁 生日礼物抽奖 🎁</h1>
        <div className="header-controls">
          <motion.button
            className={getMusicButtonClass()}
            onClick={toggleMusic}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isMusicPlaying ? '🔊' : '🔇'} 音效
          </motion.button>
          <motion.button
            className="progress-toggle-button"
            onClick={() => setShowProgressController(!showProgressController)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            ⚙️ 进度控制
          </motion.button>
        </div>
      </div>

      {/* 进度控制器 */}
      <AnimatePresence>
        {showProgressController && (
          <motion.div
            className="progress-controller"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="progress-display">
              <span className="progress-label">当前进度：</span>
              <span className="progress-value">{currentProgress} / 8</span>
            </div>
            <div className="progress-controls">
              <motion.button
                className="progress-button decrease"
                onClick={decreaseProgress}
                disabled={currentProgress <= 0}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ⬅️ 后退
              </motion.button>
              <motion.button
                className="progress-button reset"
                onClick={() => setProgress(0)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🔄 重置
              </motion.button>
              <motion.button
                className="progress-button increase"
                onClick={increaseProgress}
                disabled={currentProgress >= 8}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                前进 ➡️
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lottery-content">
        {/* 格子抽奖区域 */}
        <div className="grid-container">
          {/* 8个礼物格子 */}
          {gifts.map((gift, index) => {
            const isRevealed = revealedCards.includes(index)
            const isCurrentlySelected = selectedIndex === index

            return (
              <motion.div
                key={gift.id}
                className={`grid-cell ${isCurrentlySelected && currentStep > 0 ? 'selected' : ''} ${isCurrentlySelected && currentStep === 2 ? 'winner' : ''}`}
                animate={
                  isCurrentlySelected && currentStep === 1
                    ? { scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }
                    : isCurrentlySelected && currentStep === 2
                    ? { scale: [1, 1.3, 1.2], rotate: [0, 10, -10, 0] }
                    : { scale: 1 }
                }
                transition={{
                  duration: currentStep === 1 ? 0.125 : 0.5,
                  repeat: currentStep === 1 ? 0 : Infinity,
                  repeatDelay: 0.5
                }}
              >
                {/* 卡牌内容 */}
                <motion.div
                  className="card-inner"
                  animate={{ rotateY: isRevealed ? 180 : 0 }}
                  transition={{ duration: 0.6, type: "spring", stiffness: 200 }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* 牌背面 */}
                  <div className="card-back">
                    <div className="question-mark">❓</div>
                  </div>

                  {/* 牌正面 */}
                  <div className="card-front" style={{ background: gift.color }}>
                    <div className="gift-emoji">{gift.name.split(' ')[0]}</div>
                    <div className="gift-name-short">{gift.name.split(' ')[1] || ''}</div>
                  </div>
                </motion.div>
              </motion.div>
            )
          })}

          {/* 中间开始按钮 */}
          <motion.button
            className="center-button"
            onClick={startLottery}
            disabled={isSpinning || revealedCards.length >= gifts.length || showResult}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={isSpinning ? { scale: [1, 1.1, 1] } : {}}
            transition={isSpinning ? { repeat: Infinity, duration: 0.5 } : {}}
          >
            {isSpinning
              ? '🎯 抽奖中...'
              : revealedCards.length >= gifts.length
                ? '🎉 全翻开了！'
                : showResult
                  ? '🎯 请领取礼物'
                  : '🎁 抽奖'
            }
          </motion.button>
        </div>

        {/* 结果显示 */}
        <AnimatePresence>
          {showResult && selectedIndex !== null && (
            <motion.div
              className="result-container"
              initial={{ opacity: 0, y: 50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -50, scale: 0.8 }}
              transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
            >
              <div className="result-card" style={{ borderColor: gifts[selectedIndex].color }}>
                <div className="result-icon">🎉</div>
                <h2 className="result-title">恭喜获得！</h2>
                <div
                  className="result-gift"
                  style={{ color: gifts[selectedIndex].color }}
                >
                  {gifts[selectedIndex].name}
                </div>
                <div className="result-message">
                  {giftMessages[gifts[selectedIndex].id]}
                </div>
                <motion.button
                  className="claim-button"
                  onClick={claimGift}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  领取礼物 💝
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 装饰粒子 */}
      <div className="particles">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              opacity: 0
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              y: [null, -100]
            }}
            transition={{
              duration: 3,
              delay: Math.random() * 2,
              repeat: Infinity,
              repeatDelay: Math.random() * 3
            }}
          >
            {['🎈', '🎊', '✨', '💫'][Math.floor(Math.random() * 4)]}
          </motion.div>
        ))}
      </div>

      {/* 烟花庆祝效果 */}
      <AnimatePresence>
        {showFireworks && (
          <div className="fireworks-container">
            {[...Array(50)].map((_, i) => {
              const colors = ['#ff1493', '#ff69b4', '#ffd700', '#32cd32', '#9370db', '#ff4500', '#00ced1', '#ff6347']
              const angle = (i / 50) * Math.PI * 2 // 均匀分布在圆周上
              const distance = 100 + Math.random() * 150 // 距离中心100-250px
              const delay = Math.random() * 0.5 // 随机延迟0-0.5秒

              return (
                <motion.div
                  key={`firework-${i}`}
                  className="firework-particle"
                  initial={{
                    x: window.innerWidth / 2,
                    y: window.innerHeight / 2,
                    scale: 0,
                    opacity: 1
                  }}
                  animate={{
                    x: window.innerWidth / 2 + Math.cos(angle) * distance,
                    y: window.innerHeight / 2 + Math.sin(angle) * distance,
                    scale: [0, 1.5, 0],
                    opacity: [1, 1, 0]
                  }}
                  transition={{
                    duration: 2,
                    delay: delay,
                    ease: "easeOut"
                  }}
                  style={{
                    backgroundColor: colors[i % colors.length],
                    boxShadow: `0 0 10px ${colors[i % colors.length]}`
                  }}
                />
              )
            })}
            {/* 星星粒子 */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={`star-${i}`}
                className="firework-star"
                initial={{
                  x: window.innerWidth / 2 + (Math.random() - 0.5) * 400,
                  y: window.innerHeight / 2 + (Math.random() - 0.5) * 400,
                  scale: 0,
                  opacity: 0,
                  rotate: 0
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  rotate: [0, 180, 360]
                }}
                transition={{
                  duration: 1.5,
                  delay: Math.random() * 0.8,
                  ease: "easeInOut"
                }}
              >
                {['⭐', '✨', '💫', '🌟'][Math.floor(Math.random() * 4)]}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}

export default Lottery
