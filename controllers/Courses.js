import sequelize from '../Configuration/Sequelize.js'

const getCourses = async (req, res) => {
    try {
        
        const page = parseInt(req.query.page) || 1;
        const size = parseInt(req.query.size) || 50;
        
        const courses = await sequelize.query('EXEC select_course @PageNumber = :pNum, @PageSize = :pSize', {
            replacements: { pNum: page, pSize: size },
            type: sequelize.QueryTypes.RAW
        });
        
       return res.status(200).json({success:true,data:courses})
    } catch (error) {
        return res.status(400).json({success:false,data: error.message})   
    }
    
}
const getCourse = async (req, res) => {
    const { id } = req.params
    try {
        const course = await sequelize.query(`EXEC select_course @courseid =:courseid`, {
            replacements: { courseid: id },
            type: sequelize.QueryTypes.SELECT
        })
        
        if(course[0].Status == 404){
            return  res.status(404).json({ success: false, data: 'Course not found' })
        }
        
        const instructor = await sequelize.query(`EXEC select_instructor @instructorid =:instructorid`, {
            replacements: { instructorid: course[0].instructorid },
            type: sequelize.QueryTypes.SELECT
        })
        const topic = await sequelize.query(`EXEC select_topic @topicid =:topicid`, {
            replacements: { topicid: course[0].topicid },
            type: sequelize.QueryTypes.SELECT
        })
        return res.status(200).json({ success: true, data: {course:course[0], instructor:instructor,topic:topic[0]} })
    } catch (error) {
        return res.status(400).json({ success: false, data: error.message })
    }
}

const addCourse = async (req, res)=>{
    try {
       const course =  await sequelize.query(`EXEC insert_course @coursename =:coursename, @instructorid =:instructorid , @topicid = :topicid`, {
        replacements: {
            coursename: req.body.coursename,
            instructorid: req.body.instructorid,
            topicid: req.body.topicid
        }
    })
    res.status(201).json({ success: true, data: course });
        
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
 

}

const editCourse = async (req, res)=>{
    try {
         await sequelize.query(`EXEC update_course @courseid =:courseid, @coursename =:coursename, @instructorid =:instructorid , @topicid = :topicid`, {
            replacements: {
                courseid: req.body.courseid,
                coursename: req.body.coursename,
                instructorid: req.body.instructorid,
                topicid: req.body.topicid
            }
        })
        res.status(200).json({ success: true, data: 'Course updated successfully' });
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
}

const deleteCourse = async (req, res)=>{
    try {
        const course = await sequelize.query(`EXEC delete_course @courseid =:courseid`, {
            replacements: {
                courseid: req.body.courseid
            }
        })
        res.status(200).json({ success: true, data: 'Course deleted successfully' });
    } catch (error) {
        res.status(400).json({ success: false, data: error.message });
    }
}

const getTracks = async (req, res) => {
    try {
        const { id } = req.query;
        
        const tracks = await sequelize.query(
            `EXEC select_track @trackId = :trackId`,
            {
                replacements: { trackId: id || null },
                type: sequelize.QueryTypes.RAW
            }
        );
        
        // Check if track not found (404 status in response)
        const results = tracks[0] || [];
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