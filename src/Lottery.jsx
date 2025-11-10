import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Lottery.css'

function Lottery({ onBack }) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [currentStep, setCurrentStep] = useState(0) // 0: 未开始, 1: 闪烁阶段, 2: 最终选中
  const [revealedCards, setRevealedCards] = useState([]) // 已翻开的卡牌索引
  const [showQuiz, setShowQuiz] = useState(false) // 是否显示答题界面
  const [quizQuestions, setQuizQuestions] = useState([]) // 答题题目列表
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0) // 当前答题索引
  const [quizAnswers, setQuizAnswers] = useState({}) // 用户答案
  const [quizCompleted, setQuizCompleted] = useState(false) // 是否完成答题
  const [lotteryCount, setLotteryCount] = useState(0) // 抽奖次数计数器
  const [showProgressController, setShowProgressController] = useState(false) // 是否显示进度控制器
  const [currentProgress, setCurrentProgress] = useState(0) // 当前进度（0-8）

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

  // 伪随机抽奖顺序：3 8 4 1 5 7 6 2 (对应的索引：2, 7, 3, 0, 4, 6, 5, 1)
  const lotteryOrder = [2, 7, 3, 0, 4, 6, 5, 1]

  // 题目数据 - 只有选择题
  const generateQuizQuestions = () => [
    {
      id: 1,
      type: 'choice',
      question: "我们第一次见面是在哪里？",
      options: ["A. 图书馆", "B. 操场", "C. 食堂", "D. 教室"],
      correctAnswer: "D"
    },
    {
      id: 2,
      type: 'choice',
      question: "我最喜欢吃什么水果？",
      options: ["A. 苹果", "B. 香蕉", "C. 橙子", "D. 葡萄"],
      correctAnswer: "A"
    },
    {
      id: 3,
      type: 'choice',
      question: "我们认识多久了？",
      options: ["A. 1年", "B. 2年", "C. 3年", "D. 更久"],
      correctAnswer: "D"
    },
    {
      id: 4,
      type: 'choice',
      question: "我最喜欢什么季节？",
      options: ["A. 春天", "B. 夏天", "C. 秋天", "D. 冬天"],
      correctAnswer: "C"
    },
    {
      id: 5,
      type: 'choice',
      question: "我最喜欢的颜色是什么？",
      options: ["A. 红色", "B. 蓝色", "C. 绿色", "D. 紫色"],
      correctAnswer: "B"
    }
  ]

  // 抽奖逻辑
  const startLottery = () => {
    if (isSpinning) return

    // 检查是否还有未翻开的卡牌
    const unrevealedCards = gifts.map((_, index) => index).filter(index => !revealedCards.includes(index))
    if (unrevealedCards.length === 0) return // 所有卡牌都已翻开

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

        // 使用伪随机顺序选择礼物
        let finalIndex = lotteryOrder[lotteryCount % lotteryOrder.length]

        // 确保选择的礼物还没有被翻开
        if (revealedCards.includes(finalIndex)) {
          // 如果已经翻开，随机选择一个可用的礼物
          finalIndex = unrevealedCards[Math.floor(Math.random() * unrevealedCards.length)]
        }

        setLotteryCount(prev => prev + 1) // 增加抽奖计数

        setSelectedIndex(finalIndex)

        // 短暂延迟后显示结果并开始答题
        setTimeout(() => {
          setIsSpinning(false)
          setShowResult(true)
          // 不直接翻开卡牌，等待答题完成
        }, 500)
      }
    }, 125) // 每125ms闪烁一次
  }

  // 开始答题（抽奖完成后）
  const startQuiz = () => {
    if (showQuiz || selectedIndex === null) return

    // 随机选择3道题目
    const allQuestions = generateQuizQuestions()
    const shuffled = allQuestions.sort(() => 0.5 - Math.random())
    const selectedQuestions = shuffled.slice(0, 3)

    setQuizQuestions(selectedQuestions)
    setCurrentQuizIndex(0)
    setQuizAnswers({})
    setQuizCompleted(false)
    setShowQuiz(true)
    setShowResult(false) // 隐藏抽奖结果，开始答题
  }


  // 领取礼物（答题完成后）
  const claimGift = () => {
    if (!quizCompleted || selectedIndex === null) return

    // 检查是否全部答对
    const allCorrect = quizQuestions.every(question =>
      quizAnswers[question.id]?.correct
    )

    if (allCorrect) {
      // 全部答对，领取礼物
      setRevealedCards(prev => [...prev, selectedIndex])
      setShowQuiz(false)
      setQuizQuestions([])
      setCurrentQuizIndex(0)
      setQuizAnswers({})
      setQuizCompleted(false)
      setSelectedIndex(null)
      setCurrentStep(0)
    } else {
      // 有题目答错，重新答题
      alert('需要全部答对才能领取礼物，请重新答题！')
      setCurrentQuizIndex(0)
      setQuizAnswers({})
      setQuizCompleted(false)
    }
  }

  // 关闭答题界面
  const closeQuiz = () => {
    setShowQuiz(false)
    setQuizQuestions([])
    setCurrentQuizIndex(0)
    setQuizAnswers({})
    setQuizCompleted(false)
    setShowResult(true) // 重新显示抽奖结果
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
      setShowQuiz(false)
      setQuizQuestions([])
      setCurrentQuizIndex(0)
      setQuizAnswers({})
      setQuizCompleted(false)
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
      setShowQuiz(false)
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
        <motion.button
          className="progress-toggle-button"
          onClick={() => setShowProgressController(!showProgressController)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ⚙️ 进度控制
        </motion.button>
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
                ? '🎉 全都翻开了！'
                : showResult
                  ? '🎯 请先答题'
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
                <div className="result-hint">
                  🎓 需要答题才能领取礼物
                </div>
                <motion.button
                  className="quiz-button"
                  onClick={startQuiz}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  开始答题 🎯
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
        {showQuiz && quizQuestions.length > 0 && (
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
                <h2>🎓 答题领取礼物</h2>
                <div className="quiz-progress">
                  {currentQuizIndex + 1} / {quizQuestions.length}
                </div>
                <button className="close-quiz" onClick={closeQuiz}>×</button>
              </div>

              <div className="quiz-content">
                {!quizCompleted ? (
                  // 答题中
                  <>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentQuizIndex}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="question">
                          {quizQuestions[currentQuizIndex].question}
                        </div>

                        {/* 选择题 */}
                        <div className="options">
                          {quizQuestions[currentQuizIndex].options.map((option, index) => {
                            const questionId = quizQuestions[currentQuizIndex].id
                            const isSelected = quizAnswers[questionId]?.answer === option.charAt(0)
                            const isAnswered = quizAnswers[questionId] !== undefined
                            const isCorrectOption = option.charAt(0) === quizQuestions[currentQuizIndex].correctAnswer

                            return (
                              <motion.button
                                key={index}
                                className={`option-button ${
                                  isSelected ? 'selected' : ''
                                } ${
                                  isSelected && isAnswered ? (
                                    quizAnswers[questionId].correct ? 'correct' : 'wrong'
                                  ) : ''
                                } ${
                                  !isSelected && isAnswered && isCorrectOption ? 'correct-answer' : ''
                                }`}
                                onClick={() => {
                                  if (isAnswered) return
                                  const selectedAnswer = option.charAt(0)
                                  const currentQuestion = quizQuestions[currentQuizIndex]
                                  const isCorrect = selectedAnswer === currentQuestion.correctAnswer

                                  console.log('选择题检查:', selectedAnswer, 'vs', currentQuestion.correctAnswer, '结果:', isCorrect)

                                  setQuizAnswers(prev => ({
                                    ...prev,
                                    [questionId]: { answer: selectedAnswer, correct: isCorrect }
                                  }))

                                  // 自动进入下一题或完成答题
                                  if (currentQuizIndex < quizQuestions.length - 1) {
                                    setTimeout(() => {
                                      setCurrentQuizIndex(prev => prev + 1)
                                    }, 1500)
                                  } else {
                                    setTimeout(() => {
                                      setQuizCompleted(true)
                                    }, 1500)
                                  }
                                }}
                                whileHover={{ scale: isAnswered ? 1 : 1.02 }}
                                whileTap={{ scale: isAnswered ? 1 : 0.98 }}
                                disabled={isAnswered}
                              >
                                {option}
                                {isSelected && isAnswered && (
                                  <span className="answer-icon">
                                    {quizAnswers[questionId].correct ? '✅' : '❌'}
                                  </span>
                                )}
                                {!isSelected && isAnswered && isCorrectOption && (
                                  <span className="answer-icon">
                                    ✅
                                  </span>
                                )}
                              </motion.button>
                            )
                          })}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </>
                ) : (
                  // 答题完成
                  <motion.div
                    className="quiz-completed"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="completion-icon">🎉</div>
                    <h3>答题完成！</h3>

                    <div className="quiz-summary">
                      {quizQuestions.map((question, index) => (
                        <div key={question.id} className="summary-item">
                          <span className="question-number">第{index + 1}题:</span>
                          <span className={`answer-status ${
                            quizAnswers[question.id]?.correct ? 'correct' : 'wrong'
                          }`}>
                            {quizAnswers[question.id]?.correct ? '✅ 正确' : '❌ 错误'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <motion.button
                      className="claim-button"
                      onClick={claimGift}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      领取礼物 💝
                    </motion.button>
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
