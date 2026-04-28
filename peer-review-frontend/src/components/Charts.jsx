import { motion } from 'framer-motion'

export function SimpleBarChart({ data, title, height = 200 }) {
  if (!data || data.length === 0) return null

  const maxValue = Math.max(...data.map(d => d.value))
  
  return (
    <div style={styles.chartContainer}>
      <h3 style={styles.chartTitle}>{title}</h3>
      <div style={{ ...styles.chart, height }}>
        {data.map((item, index) => (
          <div key={item.label} style={styles.barContainer}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
              style={{
                ...styles.bar,
                backgroundColor: item.color || '#667eea'
              }}
            />
            <span style={styles.barLabel}>{item.label}</span>
            <span style={styles.barValue}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SimplePieChart({ data, title, size = 120 }) {
  if (!data || data.length === 0) return null

  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = 0

  return (
    <div style={styles.pieContainer}>
      <h3 style={styles.chartTitle}>{title}</h3>
      <div style={styles.pieWrapper}>
        <svg width={size} height={size} style={styles.pieSvg}>
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100
            const angle = (item.value / total) * 360
            const startAngle = currentAngle
            const endAngle = currentAngle + angle
            currentAngle += angle

            const x1 = size/2 + (size/2 - 10) * Math.cos((startAngle - 90) * Math.PI / 180)
            const y1 = size/2 + (size/2 - 10) * Math.sin((startAngle - 90) * Math.PI / 180)
            const x2 = size/2 + (size/2 - 10) * Math.cos((endAngle - 90) * Math.PI / 180)
            const y2 = size/2 + (size/2 - 10) * Math.sin((endAngle - 90) * Math.PI / 180)

            const largeArcFlag = angle > 180 ? 1 : 0
            const pathData = `M ${size/2} ${size/2} L ${x1} ${y1} A ${size/2 - 10} ${size/2 - 10} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`

            return (
              <motion.path
                key={item.label}
                d={pathData}
                fill={item.color || '#667eea'}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 0.8, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ opacity: 1, scale: 1.05 }}
              />
            )
          })}
        </svg>
        <div style={styles.pieLegend}>
          {data.map((item, index) => (
            <div key={item.label} style={styles.legendItem}>
              <div 
                style={{
                  ...styles.legendColor,
                  backgroundColor: item.color || '#667eea'
                }}
              />
              <span style={styles.legendLabel}>{item.label}</span>
              <span style={styles.legendValue}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = {
  chartContainer: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
    backdropFilter: 'blur(16px)',
  },
  chartTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 16,
    textAlign: 'center',
  },
  chart: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    gap: 8,
    padding: '0 10px',
  },
  barContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
    maxWidth: 60,
  },
  bar: {
    width: '100%',
    minHeight: 4,
    borderRadius: '4px 4px 0 0',
    marginBottom: 8,
  },
  barLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    marginBottom: 4,
  },
  barValue: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  pieContainer: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
    backdropFilter: 'blur(16px)',
  },
  pieWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
  },
  pieSvg: {
    flexShrink: 0,
  },
  pieLegend: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
    flexShrink: 0,
  },
  legendLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    flex: 1,
  },
  legendValue: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
}