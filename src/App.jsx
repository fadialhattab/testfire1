import 'bootstrap/dist/css/bootstrap.css'
import {
  auth,
  db,
  loginWithEmail,
  loginWithGoogle,
  registerWithEmail
} from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where
} from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { like } from 'firebase/firestore/pipelines'

function App() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [todos, setTodos] = useState([])
  const [error, setError] = useState("")
  const [newTodo, setNewTodo] = useState("")
  const [editText, setEditText] = useState("")
  const [EditingTodo, setEditingTodo] = useState(null)

  // track auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (currentUser) fetchTodos(currentUser.uid)
    })
    return () => unsubscribe()
  }, [])

  //fetch todo
  const fetchTodos = async (uid) => {
    const q = query(
      collection(db, "todos"),
      where("userId", "==", uid)
    )
    const snapshot = await getDocs(q)
    setTodos(
      snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() })
      )
    )
  }
  // add todo
  const addTodo = async () => {
    if (!newTodo.trim() || !user) return
    await addDoc(
      collection(db, "todos"),
      {
        text: newTodo,
        userId: user.uid
      }
    )
    setNewTodo("")
    fetchTodos(user.uid)
  }

  // save update
  const saveUpdate = async () => {
    if (!editText.trim() || !EditingTodo) return
    const ref = doc(db, "todos", EditingTodo.id)
    await updateDoc(ref, { text: editText })
    setEditingTodo(null)
    setEditText("")
    fetchTodos(user.uid)
  }
  // delete todo
  const deleteTodo = async (id) => {
    const ref = doc(db, "todos", id)
    await deleteDoc(ref)
    fetchTodos(user.uid)
  }

  const handleLogin = async () => {
    setError("")
    try {
      if (!email || !password) {
        setError("Email and Password are Required")
        return
      }
      await loginWithEmail(email, password)
    } catch (error) {
      switch (error.code) {
        case "auth/invalid-email":
          setError("Invalid Email Format")
      }
    }
  }
  const handleRegister = async () => {
    setError("")
    try {
      if (!email || !password) {
        setError("Email and Password are Required")
        return
      }
      if (password.length < 6) {
        setError("password should be more than 6 characters")
        return
      }


      await registerWithEmail(email, password)
    } catch (error) {
      switch (error.code) {
        case "auth/invalid-email":
          setError("Invalid Email Format")
      }
    }
  }

  const handleGoogleLogin = async () => {
    setError("")
    try {
      await loginWithGoogle()
    } catch (error) {
      setError("Google Login Failed")
    }
  }
  const handleLogout = async () => {
    await signOut(auth)
  }


  return (
    <div className='container py-5'>
      {
        user ?
        (
          <div>
              <div className='d-flex justify-content-between mb-4'>
                <h2>Welcome {user.email}</h2>
                {/* <img src={user.photoURL} alt="" /> */}
                <button onClick={handleLogout}
                className='btn btn-outline-danger'
                >Logout</button>
              </div>

              {/* Todo Input */}
              <div className='input-group mb-3'>
                <input value={newTodo}
                onChange={(e)=> setNewTodo(e.target.value)}
                className='form-control'
                type="text" placeholder='Enter a Todo'/>

                <button onClick={addTodo}
                className='btn btn-primary'>
                  Add
                  </button>
              </div>

            {/* Todo List */}
            <ul className='list-group'>
              {
                todos.map((todo)=>
                <li key={todo.id}
                className='list-group-item d-flex justify-content-between'>
                  {todo.text}
                  <div>
                    <button onClick={()=>{
                      setEditingTodo(todo)
                      setEditText(todo.text)
                    }}
                    className='btn btn-sm btn-outline-warning me-2'>
                      ✏️
                      </button>
                    <button onClick={()=> deleteTodo(todo.id)}
                    className='btn btn-sm btn-outline-danger'>
                      ✖️
                      </button>
                  </div>
                </li>)
              }
            </ul>

          {/* MODEL */}
          {
            EditingTodo &&
            <div className='modal d-block' tabIndex="-1" 
            style={{backgroundColor:"rgba(0,0,0,0.5)"}}>

              <div className='modal-dialog'>
                  <div className='modal-content'>
                    <div className='modal-header'>
                      <h5 className='modal-title'>Edit Todo</h5>
                      <button onClick={()=> setEditingTodo(null)}
                      type='button' className='btn-close'></button>
                    </div>
                    <div className='modal-body'>
                      <input value={editText} 
                      onChange={(e)=> setEditText(e.target.value)}
                      type="text" className='form-control' />
                    </div>
                    <div className='modal-footer'>
                      <button className='btn btn-secondary'
                      onClick={()=> setEditingTodo(null)}
                      >Cancel</button>
                      <button onClick={saveUpdate}
                      className='btn btn-success'>
                        Save
                      </button>
                    </div>
                  </div>
              </div>
            </div>
          }

          </div>
        ):
        (
         <div className='card p-4 mx-auto'>
          <h3 className='text-center'>Login or Register</h3>
    {error && <div className='alert alert-danger'>{error}</div>}

    <input value={email} 
    onChange={(e)=> setEmail(e.target.value)}
    className='form-control mb-2'
    type="email" placeholder='Email' />

  <input value={password} 
    onChange={(e)=> setPassword(e.target.value)}
    className='form-control mb-2'
    type="password" placeholder='Password' />

    <button onClick={handleLogin} className='btn btn-primary mb-2'>
      Login
    </button>
    <button onClick={handleRegister} className='btn btn-primary mb-2'>
      Register
    </button>

    <hr />

    <button onClick={handleGoogleLogin} className='btn btn-danger'>
      Login with Google
    </button>
         </div>
        )
      }
    </div>
  )
}

export default App
