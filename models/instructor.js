import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class instructor extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    instructorid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    instructorname: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    deptid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'department',
        key: 'departmentid'
      }
    }
  }, {
    sequelize,
    tableName: 'instructor',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__instruct__0030FE6C7018DB87",
        unique: true,
        fields: [
          { name: "instructorid" },
        ]
      },
    ]
  });
  }
}
