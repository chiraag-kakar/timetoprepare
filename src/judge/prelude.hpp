#include <bits/stdc++.h>
using namespace std;
struct ListNode{int val;ListNode*next;ListNode():val(0),next(nullptr){}ListNode(int x):val(x),next(nullptr){}ListNode(int x,ListNode*n):val(x),next(n){}};
struct TreeNode{int val;TreeNode*left,*right;TreeNode():val(0),left(nullptr),right(nullptr){}TreeNode(int x):val(x),left(nullptr),right(nullptr){}TreeNode(int x,TreeNode*l,TreeNode*r):val(x),left(l),right(r){}};
struct Node{int val;Node*next=nullptr,*random=nullptr;vector<Node*>neighbors;Node(int v=0):val(v){}};
const int NUL=-987654;
ListNode* mkL(vector<int> a){ListNode d,*c=&d;for(int x:a){c->next=new ListNode(x);c=c->next;}return d.next;}
TreeNode* mkT(vector<int> a){if(a.empty())return nullptr;auto r=new TreeNode(a[0]);queue<TreeNode*>q;q.push(r);size_t i=1;while(i<a.size()){auto n=q.front();q.pop();if(a[i]!=NUL){n->left=new TreeNode(a[i]);q.push(n->left);}i++;if(i<a.size()&&a[i]!=NUL){n->right=new TreeNode(a[i]);q.push(n->right);}i++;}return r;}
TreeNode* findN(TreeNode*r,int v){if(!r||r->val==v)return r;auto l=findN(r->left,v);return l?l:findN(r->right,v);}
string D(int x){return to_string(x);}string D(long long x){return to_string(x);}string D(bool b){return b?"true":"false";}string D(double d){ostringstream o;o<<setprecision(12)<<d;return o.str();}
string D(const string&s){string o="\"";for(char c:s){if(c=='"'||c=='\\')o+='\\';o+=c;}return o+"\"";}string D(char c){return D(string(1,c));}
template<class T>string D(const vector<T>&v){string o="[";for(size_t i=0;i<v.size();i++){if(i)o+=",";T t=v[i];o+=D(t);}return o+"]";}
string D(ListNode*n){vector<int>o;while(n){o.push_back(n->val);n=n->next;}return D(o);}
string DT(TreeNode*r){vector<string>o;queue<TreeNode*>q;q.push(r);while(!q.empty()){auto n=q.front();q.pop();if(!n){o.push_back("null");continue;}o.push_back(to_string(n->val));q.push(n->left);q.push(n->right);}while(!o.empty()&&o.back()=="null")o.pop_back();string s="[";for(size_t i=0;i<o.size();i++){if(i)s+=",";s+=o[i];}return s+"]";}
string D(TreeNode*r){return DT(r);}
template<class T>void tidy(vector<T>&v){sort(v.begin(),v.end());}
template<class T>void tidy2(vector<vector<T>>&v){for(auto&x:v)sort(x.begin(),x.end());sort(v.begin(),v.end());}
int good=0,all_=0;
void check(const string&got,const string&want){all_++;if(got==want)good++;else cout<<"Test "<<all_<<": got "<<got<<", expected "<<want<<"\n";}
