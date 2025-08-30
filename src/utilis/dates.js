const transMonth = (m) => {
  switch(m) {
    case 0:
      return 'Jan'
    case 1:
      return 'Feb'
    case 2:
      return 'Mar'
    case 3:
      return 'Apr'
    case 4:
      return 'May'
    case 5:
      return 'Jun'
    case 6:
      return 'Jul'
    case 7:
      return 'Aug'
    case 8:
      return 'Sep'
    case 9:
      return 'Oct'
    case 10:
      return 'Nov'
    case 11:
      return 'Dec'
  }
}

export const formatDays = (date, t) => {
  if(date == '******') {
    return '******'
  }
  let d = new Date(date)
  let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
  if (diff < 60) {
    return t ? `${t('Days on Site')} ${diff} ${t('days')}` : `${diff} days ago`
  } else {
    return t ? `${t('On Site Since')} ${transMonth(d.getMonth())} ${d.getFullYear()}` : `Listed in ${transMonth(d.getMonth())} ${d.getFullYear()}`
  }
}

export const formatDate = (date) => {
  if (!date || !date.year || !date.month || !date.day) {
    return ''; // Return an empty string if the date object is incomplete
  }
  // This logic correctly parses the month name to a number for the Date constructor
  const monthIndex = new Date(Date.parse(date.month + " 1, 2012")).getMonth();
  return new Date(date.year, monthIndex, date.day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};