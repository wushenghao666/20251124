import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Confetti from 'react-confetti'
import Lottery from './Lottery'
import './App.css'

// 主页面组件
function HomePage({
  showConfetti,
  hearts,
  cakeClicked,
  audioRef,
  onCakeClick,
  onGiftClick
}) {
  return (
    <div className="app">
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          numberOfPieces={200}
          recycle={false}
        />
      )}

      {/* 漂浮的心形 */}
      {hearts.map(heart => (
        <motion.div
          key={heart.id}
          className="floating-heart"
          initial={{ y: window.innerHeight, x: heart.x, opacity: 0 }}
          animate={{ y: -100, opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 4,
            delay: heart.delay,
            ease: "easeOut"
          }}
        >
          ❤️
        </motion.div>
      ))}

      <div className="container">
        {/* 标题动画 */}
        <motion.h1
          className="title"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          生日快乐！🎂
        </motion.h1>

        {/* 生日信息 */}
        <motion.div
          className="message"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <p>亲爱的宝贝，</p>
          <p>今天是你的生日，愿你永远快乐，心想事成！</p>
          <p>我爱你 ❤️</p>
        </motion.div>

        {/* 生日蛋糕 */}
        <motion.div
          className="cake"
          initial={{ scale: 0 }}
          animate={{
            scale: cakeClicked ? [1, 1.1, 0.9, 1] : 1,
            rotate: cakeClicked ? [0, -5, 5, 0] : 0
          }}
          transition={{
            duration: cakeClicked ? 0.5 : 1,
            delay: cakeClicked ? 0 : 1.5,
            type: cakeClicked ? "tween" : "spring",
            bounce: cakeClicked ? 0 : 0.4
          }}
          onClick={onCakeClick}
        >
          <div className="cake-base"></div>
          <div className="cake-middle"></div>
          <div className="cake-top"></div>
          <div className="candle">
            <div className="flame"></div>
          </div>
          <div className="candle" style={{left: '30%'}}>
            <div className="flame"></div>
          </div>
          <div className="candle" style={{left: '60%'}}>
            <div className="flame"></div>
          </div>
        </motion.div>

        <motion.p
          className="instruction"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
        >
          点击蛋糕开始庆祝！🎉
        </motion.p>

        {/* 礼物盒子 */}
        <motion.div
          className="gift"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 2.5 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onGiftClick}
          style={{ cursor: 'pointer' }}
        >
          🎁
        </motion.div>

        {/* 星星装饰 */}
        <div className="stars">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="star"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                opacity: 0
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0]
              }}
              transition={{
                duration: 2,
                delay: Math.random() * 3,
                repeat: Infinity,
                repeatDelay: Math.random() * 5
              }}
            >
              ⭐
            </motion.div>
          ))}
        </div>
      </div>

      {/* 背景音乐 - 生日快乐 */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onError={() => console.log('音频加载失败')}
      >
        <source src="https://www.soundjay.com/misc/sounds/happy-birthday-song.mp3" type="audio/mpeg" />
        <source src="https://www.soundjay.com/misc/sounds/happy-birthday-song.wav" type="audio/wav" />
        您的浏览器不支持音频播放。
      </audio>
    </div>
  )
}

function App() {
  const [showConfetti, setShowConfetti] = useState(false)
  const [hearts, setHearts] = useState([])
  const [cakeClicked, setCakeClicked] = useState(false)
  const [currentPage, setCurrentPage] = useState('home') // 'home' 或 'lottery'
  const audioRef = useRef(null)
  const heartIdRef = useRef(0)

  useEffect(() => {
    // 初始化一些固定的心形，避免每秒重新渲染
    const initialHearts = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      delay: Math.random() * 2
    }))
    setHearts(initialHearts)

    // 只在需要时偶尔添加新心形，而不是每秒都添加
    const interval = setInterval(() => {
      heartIdRef.current += 1
      const newHeart = {
        id: heartIdRef.current,
        x: Math.random() * window.innerWidth,
        delay: Math.random() * 2
      }
      setHearts(prev => {
        // 只保留最近的10个心形
        const updated = [...prev, newHeart]
        return updated.length > 10 ? updated.slice(-10) : updated
      })
    }, 3000) // 改为每3秒添加一个心形

    return () => clearInterval(interval)
  }, [])

  // 自动播放音乐
  useEffect(() => {
    const playMusic = async () => {
      if (audioRef.current) {
        try {
          await audioRef.current.play()
        } catch (error) {
          console.log('自动播放失败，需要用户交互:', error)
          // 浏览器阻止自动播放，这是正常的
        }
      }
    }

    // 延迟播放，给页面加载一些时间
    const timer = setTimeout(playMusic, 1000)

    return () => clearTimeout(timer)
  }, [])

  const handleClick = () => {
    console.log('蛋糕被点击了！')
    setCakeClicked(true)
    setShowConfetti(true)
    setTimeout(() => {
      setShowConfetti(false)
      setCakeClicked(false)
      console.log('庆祝效果结束')
    }, 5000)
  }

  const handleGiftClick = () => {
    setCurrentPage('lottery')
  }

  const handleBackToHome = () => {
    setCurrentPage('home')
  }



  return (
    <div className="app">
      {currentPage === 'home' ? (
        <HomePage
          showConfetti={showConfetti}
          hearts={hearts}
          cakeClicked={cakeClicked}
          audioRef={audioRef}
          onCakeClick={handleClick}
          onGiftClick={handleGiftClick}
        />
      ) : (
        <Lottery onBack={handleBackToHome} />
      )}
    </div>
  )
}

export default App
