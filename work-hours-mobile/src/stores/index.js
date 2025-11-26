import { defineStore } from 'pinia'
import axios from 'axios'
import { showToast, showNotify } from 'vant'

// API配置 - 与PC端共用同一个后端
const API_BASE_URL = 'http://39.98.59.162:8081/api'

// 用于在拦截器中访问 store 和 router
let appStore = null
let appRouter = null

// 设置拦截器依赖（在 main.js 中调用）
export function setupInterceptors(store, router) {
  appStore = store
  appRouter = router
}

export const useAppStore = defineStore('app', {
  state: () => ({
    // 用户信息
    user: {
      id: null,
      token: '',
      tripStartDate: null,
      createTime: null
    },
    
    // 登录状态
    isLoggedIn: false,
    satoken: '',
    
    // 节假日数据 (按年份存储)
    holidayData: {},
    
    // 休息记录
    restRecords: [],
    
    // 统计数据
    statistics: {
      workDays: 0,
      restDays: 0,
      shouldRestDays: 0,
      owedRestDays: 0,
      travelDays: 0,
      totalDays: 0,
      periodStart: null,
      periodEnd: null
    },
    
    // 当前日历状态
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    includeTravel: false,
    
    // 未来日期选择限制
    futureSelectedDate: null,
    
    // 加载状态
    loading: false
  }),
  
  getters: {
    // 获取当前月份的日历数据
    currentMonthDays: (state) => {
      const year = state.currentYear
      const month = state.currentMonth
      const daysInMonth = new Date(year, month, 0).getDate()
      const firstDay = new Date(year, month - 1, 1)
      
      const today = new Date()
      const todayStr = today.getFullYear() + '-' + 
                      String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                      String(today.getDate()).padStart(2, '0')
      
      const days = []
      
      // 计算第一天是周几（周一为1，周日为7）
      const firstWeekday = firstDay.getDay() === 0 ? 7 : firstDay.getDay()
      
      // 添加上个月的空白日期以对齐
      for (let i = 1; i < firstWeekday; i++) {
        days.push({ isEmpty: true })
      }
      
      // 添加当月的日期
      for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month - 1, day)
        const dateStr = formatDateUtil(currentDate)
        const monthDayKey = formatMonthDayUtil(currentDate)
        
        days.push({
          date: dateStr,
          day: day,
          weekday: currentDate.getDay() === 0 ? 7 : currentDate.getDay(),
          weekdayName: getWeekdayNameUtil(currentDate),
          dateType: getDateTypeUtil(currentDate, monthDayKey, state.holidayData),
          dateTypeName: getDateTypeNameUtil(currentDate, monthDayKey, state.holidayData),
          holidayName: getHolidayNameUtil(monthDayKey, year, state.holidayData),
          isBeforeTrip: isBeforeTripUtil(dateStr, state.user.tripStartDate),
          isToday: dateStr === todayStr,
          userStatus: getUserStatusUtil(dateStr, state.user.tripStartDate, state.restRecords, state.futureSelectedDate),
          isEmpty: false
        })
      }
      
      return days
    },
    
    // 格式化的出差开始日期
    formattedTripStartDate: (state) => {
      if (!state.user.tripStartDate) return '未设置'
      return state.user.tripStartDate
    },
    
    // 是否有进行中的休息
    hasOngoingRest: (state) => {
      return state.restRecords.some(r => !r.endDate)
    },
    
    // 获取进行中的休息记录
    ongoingRest: (state) => {
      return state.restRecords.find(r => !r.endDate)
    }
  },
  
  actions: {
    // 登录
    async login(token) {
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
          token: token
        })
        
        if (response.data.code === 200) {
          this.user.token = token
          this.user.id = response.data.data.userId
          this.satoken = response.data.data.satoken
          this.isLoggedIn = true
          
          // 存储到localStorage
          localStorage.setItem('satoken', response.data.data.satoken)
          localStorage.setItem('userToken', token)
          localStorage.setItem('userId', response.data.data.userId)
          
          return response.data
        }
        throw new Error(response.data.message || '登录失败')
      } catch (error) {
        console.error('登录请求失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '登录失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 登出
    async logout() {
      if (this.satoken) {
        try {
          await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
            headers: {
              'satoken': this.satoken
            }
          })
          console.log('后端登出成功')
        } catch (error) {
          console.warn('后端登出失败，但仍清除前端状态：', error.message)
        }
      }
      
      // 清除前端状态
      this.user = {
        id: null,
        token: '',
        tripStartDate: null,
        createTime: null
      }
      this.isLoggedIn = false
      this.satoken = ''
      this.restRecords = []
      
      localStorage.removeItem('satoken')
      localStorage.removeItem('userToken')
      localStorage.removeItem('userId')
    },
    
    // 检查登录状态
    checkLoginStatus() {
      const satoken = localStorage.getItem('satoken')
      const userToken = localStorage.getItem('userToken')
      const userId = localStorage.getItem('userId')
      
      if (satoken && userToken) {
        this.satoken = satoken
        this.user.token = userToken
        this.user.id = userId ? parseInt(userId) : null
        this.isLoggedIn = true
        return true
      }
      return false
    },
    
    // 验证token有效性
    async validateToken() {
      if (!this.satoken) {
        return false
      }
      
      try {
        const response = await axios.get(`${API_BASE_URL}/auth/status`, {
          headers: {
            'satoken': this.satoken
          }
        })
        return response.data.code === 200 && response.data.data === true
      } catch (error) {
        if (error.response?.status === 401) {
          console.error('Token无效或已过期')
          return false
        }
        console.warn('Token验证请求失败（可能是网络问题），暂时允许访问：', error.message)
        return true
      }
    },
    
    // 获取用户状态
    async getUserStatus() {
      try {
        const response = await axios.get(`${API_BASE_URL}/user/status`, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          this.user.tripStartDate = response.data.data.tripStartDate
          this.restRecords = response.data.data.restRecords
          return response.data
        }
        throw new Error(response.data.message || '获取用户状态失败')
      } catch (error) {
        console.error('获取用户状态失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '获取用户状态失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 获取节假日数据
    async getHolidayData(year) {
      // 只有当缓存中有数据（非空对象）时才使用缓存
      if (this.holidayData[year] && Object.keys(this.holidayData[year]).length > 0) {
        return { code: 200, data: this.holidayData[year], hasData: true }
      }
      
      try {
        const response = await axios.get(`${API_BASE_URL}/holidays/${year}`, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          const holidayArray = response.data.data
          const holidayMap = {}
          
          holidayArray.forEach(holiday => {
            const monthDay = holiday.date.substring(5)
            holidayMap[monthDay] = {
              name: holiday.name,
              isHoliday: holiday.isHoliday,
              date: holiday.date
            }
          })
          
          // 只有当获取到数据时才缓存
          if (Object.keys(holidayMap).length > 0) {
            this.holidayData[year] = holidayMap
            return { ...response.data, hasData: true }
          } else {
            // 返回空数据标记，提示用户暂无该年份数据
            console.warn(`${year}年暂无节假日数据`)
            return { ...response.data, hasData: false, emptyYear: year }
          }
        }
        throw new Error(response.data.message || '获取节假日数据失败')
      } catch (error) {
        console.error('获取节假日数据失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '获取节假日数据失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 设置出差开始日期
    async setTripStartDate(startDate) {
      try {
        const response = await axios.post(`${API_BASE_URL}/user/trip-start`, {
          startDate: startDate
        }, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          this.user.tripStartDate = startDate
          return response.data
        }
        throw new Error(response.data.message || '设置出差开始日期失败')
      } catch (error) {
        console.error('设置出差开始日期失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '设置出差开始日期失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 添加休息记录
    async addRestRecord(record) {
      try {
        const response = await axios.post(`${API_BASE_URL}/rest`, record, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          this.restRecords.push(response.data.data)
          return response.data
        }
        throw new Error(response.data.message || '添加休息记录失败')
      } catch (error) {
        console.error('添加休息记录失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '添加休息记录失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 更新休息记录
    async updateRestRecord(id, record) {
      try {
        const response = await axios.put(`${API_BASE_URL}/rest/${id}`, record, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          const index = this.restRecords.findIndex(r => r.id === id)
          if (index !== -1) {
            this.restRecords[index] = response.data.data
          }
          return response.data
        }
        throw new Error(response.data.message || '更新休息记录失败')
      } catch (error) {
        console.error('更新休息记录失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '更新休息记录失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 删除休息记录
    async deleteRestRecord(id) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/rest/${id}`, {
          headers: {
            'satoken': this.satoken
          }
        })
        
        if (response.data.code === 200) {
          const index = this.restRecords.findIndex(r => r.id === id)
          if (index !== -1) {
            this.restRecords.splice(index, 1)
          }
          return response.data
        }
        throw new Error(response.data.message || '删除休息记录失败')
      } catch (error) {
        console.error('删除休息记录失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '删除休息记录失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 获取统计数据
    async getStatistics(params = {}) {
      try {
        let response
        
        if (!params.startDate && !params.endDate) {
          response = await axios.get(`${API_BASE_URL}/statistics/default`, {
            params: {
              includeTravel: params.includeTravel || false
            },
            headers: {
              'satoken': this.satoken
            }
          })
        } else {
          response = await axios.post(`${API_BASE_URL}/statistics`, {
            startDate: params.startDate,
            endDate: params.endDate,
            includeTravel: params.includeTravel || false
          }, {
            headers: {
              'satoken': this.satoken
            }
          })
        }
        
        if (response.data.code === 200) {
          this.statistics = {
            workDays: response.data.data.workDays,
            restDays: response.data.data.actualRestDays,
            shouldRestDays: response.data.data.shouldRestDays,
            owedRestDays: response.data.data.owedRestDays,
            travelDays: response.data.data.travelDays,
            totalDays: response.data.data.totalDays,
            periodStart: response.data.data.startDate,
            periodEnd: response.data.data.endDate
          }
          return response.data
        }
        throw new Error(response.data.message || '获取统计数据失败')
      } catch (error) {
        console.error('获取统计数据失败：', error)
        if (error.response && error.response.data) {
          throw new Error(error.response.data.message || '获取统计数据失败')
        }
        throw new Error('网络请求失败，请检查后端是否启动')
      }
    },
    
    // 切换月份
    prevMonth() {
      if (this.currentMonth === 1) {
        this.currentMonth = 12
        this.currentYear--
      } else {
        this.currentMonth--
      }
    },
    
    nextMonth() {
      if (this.currentMonth === 12) {
        this.currentMonth = 1
        this.currentYear++
      } else {
        this.currentMonth++
      }
    },
    
    goToday() {
      const today = new Date()
      this.currentYear = today.getFullYear()
      this.currentMonth = today.getMonth() + 1
    },
    
    // 获取排序后的休息记录
    getSortedRestRecords() {
      return [...this.restRecords].sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    },
    
    // 验证日期间隔（至少1天工作时间）
    validateDateInterval(date1, date2) {
      const d1 = new Date(date1)
      const d2 = new Date(date2)
      const diffTime = Math.abs(d2 - d1)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays >= 2
    },
    
    // 检查日期是否与现有休息记录冲突
    checkDateConflict(startDate, endDate, excludeId = null) {
      const records = this.restRecords.filter(r => r.id !== excludeId)
      
      for (const record of records) {
        const recordStart = new Date(record.startDate)
        const recordEnd = record.endDate ? new Date(record.endDate) : new Date()
        const checkStart = new Date(startDate)
        const checkEnd = endDate ? new Date(endDate) : new Date()
        
        if (checkStart <= recordEnd && checkEnd >= recordStart) {
          return record
        }
      }
      return null
    },
    
    // 分析点击日期的可用操作
    analyzeClickOptions(clickDate) {
      const today = new Date().toISOString().split('T')[0]
      const sortedRecords = this.getSortedRestRecords()
      
      const isFuture = clickDate > today
      if (isFuture && this.futureSelectedDate && this.futureSelectedDate !== clickDate) {
        return []
      }
      
      let position = 'before_all'
      let prevRecord = null
      let nextRecord = null
      let conflictRecord = null
      
      for (let i = 0; i < sortedRecords.length; i++) {
        const record = sortedRecords[i]
        const recordStart = new Date(record.startDate)
        const clickDateObj = new Date(clickDate)
        
        if (clickDateObj < recordStart) {
          nextRecord = record
          if (i === 0) {
            position = 'before_all'
          } else {
            position = 'between'
            prevRecord = sortedRecords[i - 1]
          }
          break
        } else if (record.endDate) {
          const recordEnd = new Date(record.endDate)
          if (clickDateObj >= recordStart && clickDateObj <= recordEnd) {
            position = 'within'
            prevRecord = record
            break
          }
        } else {
          if (clickDate === record.startDate) {
            position = 'within'
            prevRecord = record
            break
          }
        }
        
        if (i === sortedRecords.length - 1) {
          position = 'after_all'
          prevRecord = record
        }
      }
      
      if (prevRecord && prevRecord.endDate) {
        if (!this.validateDateInterval(prevRecord.endDate, clickDate)) {
          conflictRecord = prevRecord
        }
      }
      
      if (nextRecord && !conflictRecord) {
        if (!this.validateDateInterval(clickDate, nextRecord.startDate)) {
          conflictRecord = nextRecord
        }
      }
      
      return this.generateOptionsForPosition(position, clickDate, prevRecord, nextRecord, isFuture, conflictRecord, sortedRecords)
    },
    
    // 根据位置生成操作选项
    generateOptionsForPosition(position, clickDate, prevRecord, nextRecord, isFuture, conflictRecord, sortedRecords) {
      const options = []
      
      if (conflictRecord) {
        return this.generateConflictOptions(clickDate, conflictRecord)
      }
      
      switch (position) {
        case 'before_all':
          if (sortedRecords.length === 0) {
            options.push({
              type: 'new_rest_start',
              startDate: clickDate,
              label: '开始休息',
              description: `从${clickDate}开始休息`,
              priority: 'high'
            })
          } else {
            options.push({
              type: 'new_rest_end',
              endDate: clickDate,
              label: '设为休息结束日期',
              description: '需要选择对应的休息开始日期',
              priority: 'high'
            })
            
            if (nextRecord) {
              options.push({
                type: 'modify_start',
                target: nextRecord,
                newDate: clickDate,
                label: '修改休息开始日期',
                description: `将${nextRecord.startDate}开始的休息修改为${clickDate}开始`,
                priority: 'low'
              })
            }
          }
          break
          
        case 'between':
          if (this.canStartRestAt(clickDate)) {
            options.push({
              type: 'new_rest_start',
              startDate: clickDate,
              label: '开始新的休息',
              description: `从${clickDate}开始休息，需选择结束日期`,
              priority: 'high'
            })
          }
          
          if (this.canEndRestAt(clickDate)) {
            options.push({
              type: 'new_rest_end',
              endDate: clickDate,
              label: '设为休息结束日期',
              description: `在${clickDate}结束休息，需选择开始日期`,
              priority: 'high'
            })
          }
          
          if (prevRecord) {
            options.push({
              type: 'modify_end',
              target: prevRecord,
              newDate: clickDate,
              label: '延长上次休息',
              description: `将上次休息延长到${clickDate}`,
              priority: 'low'
            })
          }
          
          if (nextRecord) {
            options.push({
              type: 'modify_start',
              target: nextRecord,
              newDate: clickDate,
              label: '提前下次休息',
              description: `将下次休息提前到${clickDate}开始`,
              priority: 'low'
            })
          }
          break
          
        case 'after_all':
          if (prevRecord && !prevRecord.endDate) {
            options.push({
              type: 'end_current_rest',
              target: prevRecord,
              newDate: clickDate,
              label: '结束当前休息',
              description: `在${clickDate}结束当前休息`,
              priority: 'high'
            })
            
            options.push({
              type: 'modify_end',
              target: prevRecord,
              newDate: clickDate,
              label: '延长当前休息',
              description: `将当前休息延长到${clickDate}`,
              priority: 'low'
            })
          } else {
            options.push({
              type: 'new_rest_start',
              startDate: clickDate,
              label: '开始新的休息',
              description: isFuture ? `预设${clickDate}开始休息` : `从${clickDate}开始休息`,
              priority: 'high'
            })
            
            if (prevRecord) {
              options.push({
                type: 'modify_end',
                target: prevRecord,
                newDate: clickDate,
                label: '延长最后休息',
                description: `将最后一次休息延长到${clickDate}`,
                priority: 'low'
              })
            }
          }
          break
          
        case 'within':
          if (prevRecord && !prevRecord.endDate) {
            options.push({
              type: 'end_current_rest',
              target: prevRecord,
              newDate: clickDate,
              label: '结束当前休息',
              description: `在${clickDate}结束当前休息`,
              priority: 'high'
            })
          }
          
          if (prevRecord) {
            if (prevRecord.endDate) {
              options.push({
                type: 'modify_start',
                target: prevRecord,
                newDate: clickDate,
                label: '调整开始日期',
                description: `调整为${clickDate}开始`,
                priority: 'low'
              })
              
              options.push({
                type: 'modify_end',
                target: prevRecord,
                newDate: clickDate,
                label: '调整结束日期',
                description: `调整为${clickDate}结束`,
                priority: 'low'
              })
            }
          }
          break
      }
      
      return options.sort((a, b) => {
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 }
        return priorityOrder[a.priority || 'medium'] - priorityOrder[b.priority || 'medium']
      })
    },
    
    // 生成冲突情况下的选项
    generateConflictOptions(clickDate, conflictRecord) {
      const options = []
      const today = new Date().toISOString().split('T')[0]
      
      if (clickDate < conflictRecord.startDate) {
        options.push({
          type: 'modify_start',
          target: conflictRecord,
          newDate: clickDate,
          label: `将休息开始日期提前到${clickDate}`,
          description: `将${conflictRecord.startDate}${conflictRecord.endDate ? '-' + conflictRecord.endDate : '-进行中'}的开始日期修改为${clickDate}`,
          priority: 'high'
        })
      } else {
        const effectiveEndDate = conflictRecord.endDate || today
        options.push({
          type: 'modify_end',
          target: conflictRecord,
          newDate: clickDate,
          label: `将休息结束日期延后到${clickDate}`,
          description: `将${conflictRecord.startDate}-${effectiveEndDate}的结束日期修改为${clickDate}`,
          priority: 'high'
        })
      }
      
      return options
    },
    
    // 检查是否可以在指定日期开始休息
    canStartRestAt(clickDate) {
      const sortedRecords = this.getSortedRestRecords()
      
      let nextRecord = null
      for (const record of sortedRecords) {
        if (record.startDate > clickDate) {
          nextRecord = record
          break
        }
      }
      
      if (nextRecord) {
        const minEndDate = clickDate
        const nextStartDate = new Date(nextRecord.startDate)
        nextStartDate.setDate(nextStartDate.getDate() - 2)
        const maxEndDate = nextStartDate.toISOString().split('T')[0]
        return minEndDate <= maxEndDate
      }
      
      return true
    },
    
    // 检查是否可以在指定日期结束休息
    canEndRestAt(clickDate) {
      const sortedRecords = this.getSortedRestRecords()
      
      let prevRecord = null
      for (let i = sortedRecords.length - 1; i >= 0; i--) {
        const record = sortedRecords[i]
        const recordEnd = record.endDate || new Date().toISOString().split('T')[0]
        if (recordEnd < clickDate) {
          prevRecord = record
          break
        }
      }
      
      if (prevRecord) {
        const prevEndDate = new Date(prevRecord.endDate || prevRecord.startDate)
        prevEndDate.setDate(prevEndDate.getDate() + 2)
        const minStartDate = prevEndDate.toISOString().split('T')[0]
        const maxStartDate = clickDate
        return minStartDate <= maxStartDate
      }
      
      return true
    }
  }
})

// 工具函数
function formatDateUtil(date) {
  if (typeof date === 'string') return date
  if (date instanceof Date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  return date
}

function formatMonthDayUtil(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}-${day}`
}

function getWeekdayNameUtil(date) {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekdays[date.getDay()]
}

function getDateTypeUtil(date, monthDayKey, holidayData) {
  const yearKey = date.getFullYear().toString()
  const yearHolidayData = holidayData[yearKey] || {}
  
  if (yearHolidayData[monthDayKey]) {
    return yearHolidayData[monthDayKey].isHoliday ? 2 : 3
  }
  
  const dayOfWeek = date.getDay()
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return 1
  }
  
  return 0
}

function getDateTypeNameUtil(date, monthDayKey, holidayData) {
  const type = getDateTypeUtil(date, monthDayKey, holidayData)
  const typeNames = ['工作日', '周末', '节假日', '调休']
  return typeNames[type]
}

function getHolidayNameUtil(monthDayKey, year, holidayData) {
  const yearHolidayData = holidayData[year] || {}
  return yearHolidayData[monthDayKey]?.name || null
}

function isBeforeTripUtil(dateStr, tripStartDate) {
  if (!tripStartDate) return true
  return new Date(dateStr) < new Date(tripStartDate)
}

function getUserStatusUtil(dateStr, tripStartDate, restRecords, futureSelectedDate) {
  if (dateStr === tripStartDate) return 'trip_start'
  
  const today = new Date()
  const todayStr = today.getFullYear() + '-' + 
                  String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                  String(today.getDate()).padStart(2, '0')
  
  for (const record of restRecords) {
    if (dateStr === record.startDate) return 'rest_start'
    if (dateStr === record.endDate) return 'rest_end'
    
    const effectiveEndDate = record.endDate || (futureSelectedDate || todayStr)
    
    if (dateStr > record.startDate && dateStr <= effectiveEndDate) {
      return 'rest_period'
    }
  }
  
  return null
}

// 防止重复处理401错误的标志
let isHandling401 = false

// Axios 响应拦截器
axios.interceptors.response.use(
  response => response,
  error => {
    // 处理 401 未授权错误
    if (error.response?.status === 401 && !isHandling401) {
      isHandling401 = true
      
      console.log('检测到401错误，准备跳转登录页')
      
      // 清除本地存储的登录信息
      localStorage.removeItem('satoken')
      localStorage.removeItem('userToken')
      localStorage.removeItem('userId')
      
      // 如果 store 已初始化，清除 store 状态
      if (appStore) {
        appStore.user = {
          id: null,
          token: '',
          tripStartDate: null,
          createTime: null
        }
        appStore.isLoggedIn = false
        appStore.satoken = ''
        appStore.restRecords = []
      }
      
      // 显示通知
      showNotify({ type: 'danger', message: '登录已过期，请重新登录' })
      
      // 跳转到登录页
      if (appRouter) {
        appRouter.push('/login')
      } else {
        // 如果 router 未初始化，使用 window.location 跳转
        window.location.href = '/login'
      }
      
      setTimeout(() => {
        isHandling401 = false
      }, 1000)
    }
    return Promise.reject(error)
  }
)

