const TopFilterBar2 = ({ filterFunctions }) => {
  // ... 其他代码保持不变 ...

  // 添加学区房选择器
  const schoolDistrictOptions = [
    {
      id: 1,
      name: "All",
    },
    {
      id: 2,
      name: "Stockholm",
    },
    {
      id: 3,
      name: "Gothenburg",
    },
    {
      id: 4,
      name: "Malmö",
    },
    // ... 可以添加更多学区
  ]

  return (
    <>
      {/* ... 其他过滤器保持不变 ... */}

      {/* 添加学区房过滤器 */}
      <li className="list-inline-item position-relative">
        <button
          type="button"
          className="open-btn mb10 dropdown-toggle"
          data-bs-toggle="dropdown"
          data-bs-auto-close="outside"
        >
          School District <i className="fa fa-angle-down ms-2" />
        </button>
        <div className="dropdown-menu">
          <div className="widget-wrapper">
            <div className="radio-element">
              {schoolDistrictOptions.map((option) => (
                <div className="form-check" key={option.id}>
                  <input
                    className="form-check-input"
                    type="radio"
                    id={`schoolDistrict${option.id}`}
                    checked={filterFunctions.schoolDistrict === option.name}
                    onChange={() => filterFunctions.handleSchoolDistrict(option.name)}
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`schoolDistrict${option.id}`}
                  >
                    {option.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </li>
    </>
  )
}

export default TopFilterBar2 