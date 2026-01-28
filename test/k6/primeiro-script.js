
import http from 'k6/http';
import { sleep, check } from 'k6';



export const options = {
  vus: 10,
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<2'], // 9
    http_req_failed: ['rate<0.05'], // 5% of requests must complete below 500ms
  }
};

const instructor = {
  name: 'Rica',
  email: 'rica@io',
  password: '123456'
};

export default function() {
  // Try to register the instructor (ignore errors if already exists)
  let registerRes = http.post(
    'http://localhost:3000/instructors/register',
    JSON.stringify(instructor),
    { headers: { 'Content-Type': 'application/json' } }
  );
  console.log('Register status:', registerRes.status);

  let responseInstructorLogin = http.post(
    'http://localhost:3000/instructors/login',
    JSON.stringify({
      email: instructor.email,
      password: instructor.password
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  console.log('Login status:', responseInstructorLogin.status);
  console.log('Login body:', responseInstructorLogin.body);
  sleep(1);

  if (responseInstructorLogin.status === 200) {
    let token = responseInstructorLogin.json('token');
    let responseLesson = http.post(
      'http://localhost:3000/lessons',
      JSON.stringify({
        title: "Aula da Flauta1",
        description: "Licao da Flauta"
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        } 
      }
    );
    console.log(responseLesson.body);
    sleep(1);
  } else {
    console.error('Login failed, skipping lesson creation.');
  }
}
