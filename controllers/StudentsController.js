import sequelize from 'sequelize'
const getAllStudents = (req, res) => {
    res.status(200).json('Get all students')
}

export { getAllStudents }