import sequelize from '../Configuration/Sequelize.js'

const getCourses = async (req, res) => {
    try {
        
        const page = parseInt(req.query.page) || 1;
        const size = parseInt(req.query.size) || 50;
        
        const coursesData = await sequelize.query('CALL select_course(:courseid, :pNum, :pSize)', {
            replacements: { courseid: null, pNum: page, pSize: size },
            type: sequelize.QueryTypes.SELECT
        });
        
        const courses = Object.values(coursesData[0] || {});
        
       return res.status(200).json({success:true,data:courses})
    } catch (error) {
        return res.status(400).json({success:false,data: error.message})   
    }
    
}
const getCourse = async (req, res) => {
    const { id } = req.params
    try {
        const course = Object.values((await sequelize.query('call select_course(:courseid, :pNum, :pSize)', {
            replacements: { courseid: id, pNum: 1, pSize: 50 },
            type: sequelize.QueryTypes.SELECT
        }))[0])
        
        if(!course[0]?.courseid){
            return  res.status(404).json({ success: false, data: 'Course not found' })
        }
        
        const instructor =Object.values((await sequelize.query('call select_instructor(:instructorid)', {
            replacements: { instructorid: course[0].instructorid },
            type: sequelize.QueryTypes.SELECT
        }))[0])
        const topic = Object.values((await sequelize.query('call select_topic(:topicid)', {
            replacements: { topicid: course[0].topicid },
            type: sequelize.QueryTypes.SELECT
        }))[0])
        return res.status(200).json({ success: true, data: {course:course, instructor:instructor,topic:topic[0]} })
    } catch (error) {
        return res.status(500).json({ success: false, data: error.message })
    }
}

const addCourse = async (req, res)=>{
    try {
       const course =  await sequelize.query(`CALL insert_course(:coursename, :instructorid, :topicid)`, {
        replacements: {
            coursename: req.body.coursename,
            instructorid: req.body.instructorid,
            topicid: req.body.topicid
        },
        type: sequelize.QueryTypes.INSERT
    })
    res.status(201).json({ success: true, data: course });
        
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
 

}

const editCourse = async (req, res)=>{
    try {
         await sequelize.query(`CALL update_course(:courseid, :coursename, :instructorid, :topicid)`, {
            replacements: {
                courseid: req.body.courseid,
                coursename: req.body.coursename,
                instructorid: req.body.instructorid,
                topicid: req.body.topicid
            },
            type: sequelize.QueryTypes.UPDATE
        })
        res.status(200).json({ success: true, data: 'Course updated successfully' });
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
}

const deleteCourse = async (req, res)=>{
    try {
        const course = await sequelize.query(`CALL delete_course(:courseid)`, {
            replacements: {
                courseid: req.body.courseid
            },
            type: sequelize.QueryTypes.DELETE
        })
        res.status(200).json({ success: true, data: 'Course deleted successfully' });
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
}

const getTracks = async (req, res) => {
    try {
        const { id } = req.query;
        
        const tracksData = await sequelize.query(
            `CALL select_track(:trackId)`,
            {
                replacements: { trackId: id || null },
                type: sequelize.QueryTypes.SELECT
            }
        );
        
        // Check if track not found (404 status in response)
        const results = Object.values(tracksData[0] || {});
        const statusInfo = results.find(item => item.Status !== undefined);
        
        if (statusInfo && statusInfo.Status === 404) {
            return res.status(404).json({ success: false, message: statusInfo.Message });
        }
        
        // Filter out status message from data
        const trackData = results.filter(item => item.trackid !== undefined);
        
        return res.status(200).json({ success: true, data: trackData });
    } catch (error) {
        return res.status(400).json({ success: false, data: error.message });
    }
}

export { getCourses, getCourse, addCourse, editCourse, deleteCourse, getTracks }