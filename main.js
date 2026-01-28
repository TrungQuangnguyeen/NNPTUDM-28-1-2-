//HTTP request get,get/id,post,put/id, delete/id (soft delete)
async function LoadData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json()
        let body = document.getElementById("table-body");
        body.innerHTML = "";
        for (const post of posts) {
            let titleDisplay = post.isDeleted ? `<span style="text-decoration: line-through;">${post.title}</span>` : post.title;
            body.innerHTML += `<tr>
                <td>${post.id}</td>
                <td>${titleDisplay}</td>
                <td>${post.views}</td>
                <td><input type='submit' value='delete' onclick='Delete(${post.id})'/></td>
                <td><input type='submit' value='edit' onclick='Edit(${post.id})'/></td>
                <td><input type='submit' value='comments' onclick='ShowComments(${post.id})'/></td>
            </tr>`
        }
        return false;
    } catch (error) {
        console.log(error);
    }

}//
async function Save() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("view_txt").value;
    
    // Nếu không nhập ID, tính ID mới = maxId + 1
    if (!id) {
        let res = await fetch("http://localhost:3000/posts");
        let posts = await res.json();
        let maxId = 0;
        for (const post of posts) {
            let numId = parseInt(post.id);
            if (numId > maxId) {
                maxId = numId;
            }
        }
        id = String(maxId + 1);
    }
    
    let getItem = await fetch("http://localhost:3000/posts/" + id);
    if (getItem.ok) {
        //co item->put
        let res = await fetch('http://localhost:3000/posts/' + id,
            {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            })
        if (res.ok) {
            console.log("edit du lieu thanh cong");
        }

    } else {
        let res = await fetch('http://localhost:3000/posts',
            {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        id: id,
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            })
        if (res.ok) {
            console.log("them du lieu thanh cong");
        }
    }
    document.getElementById("id_txt").value = "";
    document.getElementById("title_txt").value = "";
    document.getElementById("view_txt").value = "";
    LoadData();

}
async function Delete(id) {
    // Soft delete: cập nhật isDeleted = true thay vì xóa cứng
    let res = await fetch('http://localhost:3000/posts/' + id, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            isDeleted: true
        })
    });
    if (res.ok) {
        console.log("xoa (soft delete) thanh cong");
    }
    LoadData();
}

async function Edit(id) {
    let res = await fetch('http://localhost:3000/posts/' + id);
    if (res.ok) {
        let post = await res.json();
        document.getElementById("id_txt").value = post.id;
        document.getElementById("title_txt").value = post.title;
        document.getElementById("view_txt").value = post.views;
    }
}

// ===== COMMENTS CRUD =====
async function ShowComments(postId) {
    try {
        let res = await fetch('http://localhost:3000/comments?postId=' + postId);
        let comments = await res.json();
        let commentHtml = "<div><h3>Comments cho post " + postId + "</h3>";
        for (const comment of comments) {
            if (!comment.isDeleted) {
                commentHtml += `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                    <span>ID: ${comment.id}</span> - 
                    <span>${comment.text}</span>
                    <button onclick="EditComment('${comment.id}', '${postId}')">Edit</button>
                    <button onclick="DeleteComment('${comment.id}')">Delete</button>
                </div>`;
            } else {
                commentHtml += `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0; opacity: 0.5;">
                    <span>ID: ${comment.id}</span> - 
                    <span style="text-decoration: line-through;">${comment.text}</span>
                    <button onclick="RestoreComment('${comment.id}')">Restore</button>
                </div>`;
            }
        }
        commentHtml += `<div>
            <input type="text" id="comment_text" placeholder="Nhập comment mới"/>
            <button onclick="AddComment('${postId}')">Add Comment</button>
        </div></div>`;
        
        let commentDiv = document.getElementById("comments-section");
        if (!commentDiv) {
            commentDiv = document.createElement("div");
            commentDiv.id = "comments-section";
            document.body.appendChild(commentDiv);
        }
        commentDiv.innerHTML = commentHtml;
    } catch (error) {
        console.log(error);
    }
}

async function AddComment(postId) {
    let text = document.getElementById("comment_text").value;
    if (!text) {
        alert("Vui lòng nhập comment");
        return;
    }
    
    // Tính ID mới
    let res = await fetch("http://localhost:3000/comments");
    let comments = await res.json();
    let maxId = 0;
    for (const comment of comments) {
        let numId = parseInt(comment.id);
        if (numId > maxId) {
            maxId = numId;
        }
    }
    let newId = String(maxId + 1);
    
    let createRes = await fetch('http://localhost:3000/comments', {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            id: newId,
            text: text,
            postId: String(postId),
            isDeleted: false
        })
    });
    
    if (createRes.ok) {
        console.log("Tạo comment thành công");
        document.getElementById("comment_text").value = "";
        ShowComments(postId);
    }
}

async function EditComment(commentId, postId) {
    let text = prompt("Nhập text mới cho comment:");
    if (!text) return;
    
    let updateRes = await fetch('http://localhost:3000/comments/' + commentId, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            text: text
        })
    });
    
    if (updateRes.ok) {
        console.log("Cập nhật comment thành công");
        ShowComments(postId);
    }
}

async function DeleteComment(commentId) {
    let postId = document.querySelector("#comments-section h3").textContent.split(" ")[3];
    let deleteRes = await fetch('http://localhost:3000/comments/' + commentId, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            isDeleted: true
        })
    });
    
    if (deleteRes.ok) {
        console.log("Xóa comment thành công");
        ShowComments(postId);
    }
}

async function RestoreComment(commentId) {
    let postId = document.querySelector("#comments-section h3").textContent.split(" ")[3];
    let restoreRes = await fetch('http://localhost:3000/comments/' + commentId, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            isDeleted: false
        })
    });
    
    if (restoreRes.ok) {
        console.log("Phục hồi comment thành công");
        ShowComments(postId);
    }
}
LoadData();
