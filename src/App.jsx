import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Confetti from 'react-confetti'
import './App.css'

function App() {
  const [showConfetti, setShowConfetti] = useState(false)
  const [hearts, setHearts] = useState([])
  const [cakeClicked, setCakeClicked] = useState(false)

  useEffect(() => {
    // 创建漂浮的心形动画
    const interval = setInterval(() => {
      const newHeart = {
        id: Date.now(),
        x: Math.random() * window.innerWidth,
        delay: Math.random() * 2
      }
      setHearts(prev => [...prev.slice(-10), newHeart]) // 保持最多10个心形
    }, 1000)

    return () => clearInterval(interval)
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
          onClick={handleClick}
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
    </div>
  )
}

export default App
