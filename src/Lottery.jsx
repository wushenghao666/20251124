import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Lottery.css'

function Lottery({ onBack }) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [currentStep, setCurrentStep] = useState(0) // 0: 未开始, 1: 闪烁阶段, 2: 最终选中
  const [revealedCards, setRevealedCards] = useState([]) // 已翻开的卡牌索引
  const [hasUnclaimedGift, setHasUnclaimedGift] = useState(false) // 是否有未领取的礼物
  const [lotteryChances, setLotteryChances] = useState(1) // 抽奖机会次数
  const [showQuiz, setShowQuiz] = useState(false) // 是否显示答题界面
  const [currentQuestion, setCurrentQuestion] = useState(null) // 当前题目
  const [quizAnswer, setQuizAnswer] = useState('') // 用户答案
  const [quizResult, setQuizResult] = useState(null) // 答题结果

  // 8个礼物格子
  const gifts = [
    { id: 1, name: '💍 钻戒', color: '#ffd700' },
    { id: 2, name: '💎 项链', color: '#ff69b4' },
    { id: 3, name: '👗 裙子', color: '#9370db' },
    { id: 4, name: '🍫 巧克力', color: '#8b4513' },
    { id: 5, name: '🌹 玫瑰', color: '#ff1493' },
    { id: 6, name: '🎁 惊喜', color: '#32cd32' },
    { id: 7, name: '💄 口红', color: '#dc143c' },
    { id: 8, name: '🧴 护肤品', color: '#00ced1' }
  ]

  // 题目数据
  const questions = [
    {
      question: "我们第一次见面是在哪里？",
      options: ["A. 图书馆", "B. 操场", "C. 食堂", "D. 教室"],
      correctAnswer: "D"
    },
    {
      question: "我的生日是哪一天？",
      options: ["A. 1月1日", "B. 2月14日", "C. 12月25日", "D. 其他"],
      correctAnswer: "D"
    },
    {
      question: "我最喜欢吃什么水果？",
      options: ["A. 苹果", "B. 香蕉", "C. 橙子", "D. 葡萄"],
      correctAnswer: "A"
    },
    {
      question: "我们认识多久了？",
      options: ["A. 1年", "B. 2年", "C. 3年", "D. 更久"],
      correctAnswer: "D"
    },
    {
      question: "我最喜欢的颜色是什么？",
      options: ["A. 红色", "B. 蓝色", "C. 绿色", "D. 紫色"],
      correctAnswer: "B"
    }
  ]

  // 抽奖逻辑
  const startLottery = () => {
    if (isSpinning || lotteryChances <= 0) return

    // 检查是否还有未翻开的卡牌
    const unrevealedCards = gifts.map((_, index) => index).filter(index => !revealedCards.includes(index))
    if (unrevealedCards.length === 0) return // 所有卡牌都已翻开

    setLotteryChances(prev => prev - 1) // 消耗一次抽奖机会

    setIsSpinning(true)
    setShowResult(false)
    setSelectedIndex(null)
    setCurrentStep(1) // 开始闪烁阶段

    // 第一阶段：快速闪烁剩余的未翻开格子 (2秒)
    let flashCount = 0
    const flashInterval = setInterval(() => {
      const randomUnrevealedIndex = unrevealedCards[flashCount % unrevealedCards.length]
      setSelectedIndex(randomUnrevealedIndex)
      flashCount++

      if (flashCount >= 16) { // 闪烁8次
        clearInterval(flashInterval)
        setCurrentStep(2) // 进入最终选择阶段

        // 从剩余未翻开的卡牌中随机选择一个
        const finalIndex = unrevealedCards[Math.floor(Math.random() * unrevealedCards.length)]

        setSelectedIndex(finalIndex)

        // 短暂延迟后显示结果并翻开卡牌
        setTimeout(() => {
          setIsSpinning(false)
          setShowResult(true)
          setHasUnclaimedGift(true)
          setRevealedCards(prev => [...prev, finalIndex])
        }, 500)
      }
    }, 125) // 每125ms闪烁一次
  }

  // 获取机会（开始答题）
  const getChance = () => {
    if (showQuiz) return

    // 随机选择一道题目
    const randomIndex = Math.floor(Math.random() * questions.length)
    setCurrentQuestion(questions[randomIndex])
    setShowQuiz(true)
    setQuizAnswer('')
    setQuizResult(null)
  }

  // 提交答案
  const submitAnswer = () => {
    if (!currentQuestion || !quizAnswer) return

    const isCorrect = quizAnswer === currentQuestion.correctAnswer
    setQuizResult(isCorrect)

    if (isCorrect) {
      // 答对获得一次抽奖机会
      setLotteryChances(prev => prev + 1)
      setTimeout(() => {
        setShowQuiz(false)
        setCurrentQuestion(null)
        setQuizResult(null)
      }, 2000)
    } else {
      // 答错可以重试
      setTimeout(() => {
        setQuizResult(null)
        setQuizAnswer('')
      }, 1500)
    }
  }

  // 关闭答题界面
  const closeQuiz = () => {
    setShowQuiz(false)
    setCurrentQuestion(null)
    setQuizAnswer('')
    setQuizResult(null)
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
      </div>

      {/* 抽奖机会显示 */}
      <div className="chance-display">
        <span className="chance-text">抽奖机会：{lotteryChances}</span>
        <motion.button
          className="get-chance-button"
          onClick={getChance}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={showQuiz}
        >
          获取
        </motion.button>
      </div>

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
            disabled={isSpinning || revealedCards.length >= gifts.length || hasUnclaimedGift || lotteryChances <= 0}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={isSpinning ? { scale: [1, 1.1, 1] } : {}}
            transition={isSpinning ? { repeat: Infinity, duration: 0.5 } : {}}
          >
            {isSpinning
              ? '🎯 抽奖中...'
              : revealedCards.length >= gifts.length
                ? '🎉 全都翻开了！'
                : hasUnclaimedGift
                  ? '请先领取礼物'
                  : lotteryChances <= 0
                    ? '⚠️ 没有抽奖机会'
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
                <motion.button
                  className="claim-button"
                  onClick={() => {
                    setShowResult(false)
                    setSelectedIndex(null)
                    setCurrentStep(0)
                    setHasUnclaimedGift(false)
                  }}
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

      {/* 答题界面 */}
      <AnimatePresence>
        {showQuiz && currentQuestion && (
          <motion.div
            className="quiz-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="quiz-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="quiz-header">
                <h2>🎓 答题获取抽奖机会</h2>
                <button className="close-quiz" onClick={closeQuiz}>×</button>
              </div>

              <div className="quiz-content">
                <div className="question">{currentQuestion.question}</div>

                <div className="options">
                  {currentQuestion.options.map((option, index) => (
                    <motion.button
                      key={index}
                      className={`option-button ${quizAnswer === option.charAt(0) ? 'selected' : ''}`}
                      onClick={() => setQuizAnswer(option.charAt(0))}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      disabled={quizResult !== null}
                    >
                      {option}
                    </motion.button>
                  ))}
                </div>

                {quizResult === null && (
                  <motion.button
                    className="submit-button"
                    onClick={submitAnswer}
                    disabled={!quizAnswer}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    提交答案
                  </motion.button>
                )}

                {quizResult === true && (
                  <motion.div
                    className="quiz-result correct"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    🎉 答对了！获得1次抽奖机会！
                  </motion.div>
                )}

                {quizResult === false && (
                  <motion.div
                    className="quiz-result wrong"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    ❌ 答错了，请重新选择！
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Lottery
