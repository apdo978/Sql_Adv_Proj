import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class student extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    studentid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    studentname: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    trackid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'track',
        key: 'trackid'
      }
    }
  }, {
    sequelize,
    tableName: 'student',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__student__4D16D2646826BA86",
        unique: true,
        fields: [
          { name: "studentid" },
        ]
      },
    ]
  });
  }
}
