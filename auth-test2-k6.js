import { check, sleep } from 'k6';
import http from 'k6/http';

//Configuración de la prueba
export let options = {
    stages: [
        { duration: '30s', target: 10 }, // Calentamiento
        { duration: '15s', target: 0 },  // Carga sostenida
        { duration: '5s', target: 10 }   // Enfriamiento
    ],
    thresholds: {
        http_req_duration: ['p(95)<600'], // 95% de las peticiones deben ser menores a 600ms
        http_req_failed: ['rate<0.01']
    }
};

//Generar correos únicos
function generarCorreo() {
    return `user_${__VU}_${__ITER}@test.com`;
}

//1. Definir los datos de prueba
export default function () {
    const correo = generarCorreo();
    const password = '123456';

    //Registrar un nuevo usuario
    let resRegister = http.post('http://localhost:3000/api/auth/register', JSON.stringify({
        correo: correo,
        contraseña: password // corregido: antes usabas una variable inexistente 'contrasenia'
    }), {
        headers: {
            'Content-Type': 'application/json'
        }
    });

    //Verificamos si la respuesta está en 201
    check(resRegister, {
        'Registro exitoso': (r) => r.status === 201
    });

    //3. Realizamos login con el usuario registrado
    let resLogin = http.post('http://localhost:3000/api/auth/login', JSON.stringify({
        correo: correo,
        contraseña: password
    }), {
        headers: {
            'Content-Type': 'application/json'
        }
    });

    const loginData = resLogin.json();

    //Validamos si el login fue exitoso y devuelve el token
    check(resLogin, {
        'login exitoso': (res) => res.status === 200 && loginData.token !== undefined,
        'token presente': () => !!loginData.token
    });

    //4. Esperar 1 segundo antes de repetir
    sleep(1);
}