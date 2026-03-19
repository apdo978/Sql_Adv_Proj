import express from 'express'
import morgan from 'morgan'
import {body , validationResult} from 'express-validator'
import 'dotenv/config';
import sequelize from './Configuration/Sequelize.js' 
import initModels from './models/init-models.js';

import studentrouter from './Routes/StudentRoute.js'
// import examsRouter from './Routes/ExamsRoute.js';
import coursesRouter from './Routes/Courses.js';
import authRouter from './Auth/auth.js';
import instructorrouter from './Routes/instructor.js';
import cors from 'cors';
import ExamsRoute from './Routes/ExamsRoute.js';
import path from 'path';
import { getStyledDocumentation } from './Documentation/docServer.js';


const app = express()
const port = process.env.PORT || 3000
const models = initModels(sequelize);
const Api_Version = process.env.API_VERSION || 'api/v1';

app.use(express.json())//to extract the body payload from the request
app.use(morgan('dev'))

app.use(cors(
{
    origin:'*',
    methods:['GET','POST','PATCH','DELETE'],
    allowedHeaders:['Content-Type','Authorization']
}

));

// app.METHOD(PATH, HANDLER)
// express.static(root, [options])
// app.use('/virtual path ', express.static('public'))

// Use a caching server like Varnish or Nginx (see also Nginx Caching) to greatly improve the speed and performance of your app.
//middle ware is function that can access req ,res and next function in the application request-response cycle
// app.use(function (req, res, next) {//executes with every request because no path is specified
//   console.log('Time:', Date.now())
//   next()
// }) app.use(mylogger)
app.use(`/${Api_Version}/student`,studentrouter)
// app.use('/Exam',examsRouter)
app.use(`/${Api_Version}/course`,coursesRouter)
app.use(`/${Api_Version}/auth`,authRouter)
app.use(`/${Api_Version}/instructor`,instructorrouter)
app.use(`/${Api_Version}/exams`,ExamsRoute)

// Serve styled API documentation
app.get(`/${Api_Version}/docs`, (req, res) => {
    const docPath = path.join(process.cwd(), "Documentation", "API_DOCUMENTATION.md");
    const styledHtml = getStyledDocumentation(docPath);
    res.setHeader('Content-Type', 'text/html');
    res.send(styledHtml);
});

// Serve Frontend in Production
if (process.env.NODE_ENV === 'production') {
    const frontendDistPath = path.join(process.cwd(), '/Front_sql_projrct_prod/dist');
    app.use(express.static(frontendDistPath));

    app.get('*', (req, res) => {
        if (!req.path.startsWith(`/${Api_Version}`)) {
            res.sendFile(path.join(frontendDistPath, 'index.html'));
        }
    });
} else {
    app.post('/', [
        body('name').notEmpty().isLength({ min: 3 })    
    ], (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return res.status(400).json({ errors: errors.array() });
        }
    
      res.status(200).json('Hello World!')
    })
}


app.listen(port, () => {
  console.log(`app listening on port http://localhost:${port}`)
})
